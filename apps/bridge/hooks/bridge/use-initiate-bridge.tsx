import { useConnection } from "@solana/wallet-adapter-react";
import { waitForTransactionReceipt } from "@wagmi/core";
import { Hex, withRetry, zeroAddress } from "viem";
import { useConfig } from "wagmi";

import { RouteProvider } from "@/codegen/model";
import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import { useAllowance } from "@/hooks/approvals/use-allowance";
import {
  useDestinationToken,
  useSelectedToken,
} from "@/hooks/tokens/use-token";
import { useChain, useFromChain, useToChain } from "@/hooks/use-chain";
import { useStatusCheck } from "@/hooks/use-status-check";
import { useTrackEvent } from "@/hooks/use-track-event";
import { useBridgeState } from "@/state/bridge";
import { useConfigState } from "@/state/config";
import { usePendingTransactions } from "@/state/pending-txs";
import { buildPendingTx } from "@/utils/build-pending-tx";
import { isRouteQuote } from "@/utils/guards";
import { nativeTokenDecimalsTo18Decimals } from "@/utils/native-token-scaling";

import { useAllowanceGasToken } from "../approvals/use-allowance-gas-token";
import { useTokenBalances } from "../balances/use-token-balances";
import { useCcipDomains } from "../ccip/use-ccip-domains";
import { useDeployment } from "../deployments/use-deployment";
import { useHyperlaneMailboxes } from "../hyperlane/use-hyperlane-mailboxes";
import { useLzDomains } from "../lz/use-lz-domains";
import { useRecipient, useSender } from "../recipient/use-recipient";
import { useRelayDomains } from "../relay/use-relay-domains";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useNativeToken } from "../tokens/use-native-token";
import { useInitiatingChainId } from "../use-initiating-chain-id";
import {
  SMART_WALLET_CHAIN_IDS,
  useIsSmartWallet,
} from "../use-is-contract-account";
import { useReceiveAmount } from "../use-receive-amount";
import { useWeiAmount } from "../use-wei-amount";
import { useIsWithdrawal } from "../use-withdrawing";
import { useBridge } from "./use-bridge";

export const useInitiateBridge = () => {
  const bridge = useBridge();
  const from = useFromChain();
  const to = useToChain();
  const token = useSelectedToken();
  const trackEvent = useTrackEvent();
  const sender = useSender();
  const recipient = useRecipient();

  const weiAmount = useWeiAmount();
  const deployment = useDeployment();
  const withdrawing = useIsWithdrawal();
  const fromToken = useSelectedToken();
  const toToken = useDestinationToken();
  const forceViaL1 = useConfigState.useForceViaL1();
  const rawAmount = useConfigState.useRawAmount();
  const setSubmittedHash = useBridgeState.useSetBridgeTransactionHash();
  const setWaitingForBridgeSignature =
    useBridgeState.useSetWaitingForBridgeSignature();

  const addPendingTransaction = usePendingTransactions.useAddTransaction();
  const updatePendingTransactionHash =
    usePendingTransactions.useUpdateTransactionByHash();
  const statusCheck = useStatusCheck();
  const hyperlaneMailboxes = useHyperlaneMailboxes();
  const lzDomains = useLzDomains();
  const ccipDomains = useCcipDomains();
  const balances = useTokenBalances();
  const receive = useReceiveAmount();
  const isSmartWallet = useIsSmartWallet();
  const relayDomains = useRelayDomains();

  const gasToken = useNativeToken();
  const { connection } = useConnection();

  const initiatingChainId = useInitiatingChainId();
  const initiatingChain = useChain(initiatingChainId);
  const wagmiConfig = useConfig();
  const route = useSelectedBridgeRoute();

  const allowance = useAllowance();
  const gasTokenAllowance = useAllowanceGasToken();
  const { toast } = useToast();

  const fn = async () => {
    if (
      !sender ||
      !initiatingChain ||
      !bridge.valid ||
      !recipient ||
      statusCheck ||
      !from ||
      !isRouteQuote(route.data?.result)
    ) {
      return;
    }

    if (isSmartWallet && !SMART_WALLET_CHAIN_IDS.includes(to?.id ?? 0)) {
      alert(`Smart Wallets not supported on ${to?.name}`);
      return;
    }

    try {
      setWaitingForBridgeSignature(true);

      const response = await bridge.write!();

      const hash =
        typeof response === "object" && "signature" in response
          ? response.signature
          : response;
      setSubmittedHash(hash);

      const type =
        route.data.id === RouteProvider.Hyperlane
          ? "hyperlane"
          : route.data.id === RouteProvider.Lz
            ? "lz"
            : route.data.id === RouteProvider.Ccip
              ? "ccip"
              : route.data.id === RouteProvider.Across
                ? "across"
                : route.data.id === RouteProvider.Cctp
                  ? "cctp"
                  : withdrawing
                    ? "withdraw"
                    : "deposit";

      trackEvent({
        event: "bridge",
        from: from?.name ?? "",
        to: to?.name ?? "",
        amount: parseFloat(rawAmount),
        token: token?.symbol ?? "",
        type,
        transactionHash: hash,
      });

      const inputAmount =
        !from?.solana && fromToken?.address === zeroAddress
          ? nativeTokenDecimalsTo18Decimals({
              amount: weiAmount,
              decimals: gasToken?.decimals ?? 18,
            })
          : weiAmount;

      const pending = buildPendingTx(
        deployment,
        sender,
        recipient,
        inputAmount,
        BigInt(receive.data?.token.raw ?? "0"),
        fromToken,
        toToken,
        withdrawing,
        hash,
        forceViaL1,
        route.data.id,
        hyperlaneMailboxes,
        ccipDomains,
        lzDomains,
        relayDomains,
        { from: from!, to: to! }
      );
      if (pending) addPendingTransaction(pending);

      if (route.data.id === RouteProvider.Relay) {
        const domain = relayDomains.find((d) => d.chainId === from.id);
        if (domain) {
          withRetry(
            () =>
              fetch(
                from.testnet
                  ? "https://api.testnets.relay.link/transactions/index"
                  : "https://api.relay.link/transactions/index",
                {
                  method: "POST",
                  headers: {
                    "content-type": "application/json",
                  },
                  body: JSON.stringify({
                    chainId: domain.relayChainId.toString(),
                    txHash: hash,
                  }),
                }
              ),
            {
              retryCount: 3,
              delay: 500,
            }
          ).catch(() => {
            toast({
              title: "Unable to notify Relay API",
              description:
                "This transaction might not show in your activity history. Please reach out to Superbridge support for more information",
            });
          });
        }
      }

      if (typeof response == "object") {
        try {
          await connection.confirmTransaction(response);
        } catch {
          toast({
            title: "Transaction expired",
            description: "Please try again",
            action: (
              <ToastAction altText="Try again" onClick={fn}>
                Try again
              </ToastAction>
            ),
          });
          throw new Error("Transaction expired");
        }
      } else {
        await waitForTransactionReceipt(wagmiConfig, {
          hash: hash as Hex,
          chainId: initiatingChain.id,
          onReplaced: ({ replacedTransaction, transaction }) => {
            updatePendingTransactionHash(
              replacedTransaction.hash,
              transaction.hash
            );
            setSubmittedHash(transaction.hash);
          },
        });
      }
    } catch (e: any) {
      setWaitingForBridgeSignature(false);
      // todo: when something goes wrong we should toast an error
      if (e.message.includes("rejected")) {
        return;
      }
    } finally {
      allowance.refetch();
      gasTokenAllowance.refetch();
      balances.refetch();
    }
  };

  return fn;
};
