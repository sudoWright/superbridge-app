import { useConnection } from "@solana/wallet-adapter-react";
import { getAddress, zeroAddress } from "viem";
import { useConfig } from "wagmi";

import { RouteProvider } from "@/codegen/model";
import { useToast } from "@/components/ui/use-toast";
import { useAllowance } from "@/hooks/approvals/use-allowance";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useBuildPendingTx } from "@/hooks/use-build-pending-tx";
import { useChain, useFromChain, useToChain } from "@/hooks/use-chain";
import { useStatusCheck } from "@/hooks/use-status-check";
import { useTrackBridgeEvent } from "@/hooks/use-track-event";
import { useBridgeState } from "@/state/bridge";
import { useLocalTransactions } from "@/state/local-txs";
import { useSettingsState } from "@/state/settings";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
  isRouteQuote,
  isRouteWaitStep,
  isSubmittedTx,
} from "@/utils/guards";
import { lzDurationOverride } from "@/utils/lz-duration-override";
import { nativeTokenDecimalsTo18Decimals } from "@/utils/native-token-scaling";
import { useNotifyRelayApi } from "@/utils/relay/notify-relay-api";

import { useAllowanceGasToken } from "../approvals/use-allowance-gas-token";
import { useTokenBalances } from "../balances/use-token-balances";
import { providerNames } from "../providers/use-provider-name";
import { useRecipient, useSender } from "../recipient/use-recipient";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useNativeToken } from "../tokens/use-native-token";
import { watchTransaction } from "../use-activity-effects";
import { useInitiatingChainId } from "../use-initiating-chain-id";
import {
  SMART_WALLET_CHAIN_IDS,
  useCapabilitiesQuery,
  useIsSmartWallet,
} from "../use-is-contract-account";
import { useReceiveAmount } from "../use-receive-amount";
import { useWeiAmount } from "../use-wei-amount";
import { useEvmAddress } from "../wallets/use-evm-address";
import { useBridge } from "./use-bridge";

export const useInitiateBridge = () => {
  const bridge = useBridge();
  const from = useFromChain();
  const to = useToChain();
  const sender = useSender();
  const recipient = useRecipient();
  const addRejectedCallsUpdate = useSettingsState.useAddRejectedCallsUpdate();

  const notifyRelayApi = useNotifyRelayApi();

  const weiAmount = useWeiAmount();
  const fromToken = useSelectedToken();
  const setBridgeSubmitted = useBridgeState.useSetBridgeSubmitted();
  const setWaitingForBridgeSignature =
    useBridgeState.useSetWaitingForBridgeSignature();

  const addPendingTransaction = useLocalTransactions.useAddTransaction();
  const updateTransaction = useLocalTransactions.useUpdateTransaction();

  const statusCheck = useStatusCheck();
  const balances = useTokenBalances();
  const receive = useReceiveAmount();
  const isSmartWallet = useIsSmartWallet();
  const savePendingTx = useBuildPendingTx();
  const capabilities = useCapabilitiesQuery();

  const gasToken = useNativeToken();
  const { connection } = useConnection();

  const initiatingChainId = useInitiatingChainId();
  const initiatingChain = useChain(initiatingChainId);
  const wagmiConfig = useConfig();
  const route = useSelectedBridgeRoute();
  const trackBridgeEvent = useTrackBridgeEvent();
  const evmAddress = useEvmAddress();

  const allowance = useAllowance();
  const gasTokenAllowance = useAllowanceGasToken();
  const { toast } = useToast();

  const fn = async () => {
    if (
      !sender ||
      !initiatingChain ||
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

      const confirmation = await bridge();
      if (!confirmation) {
        return;
      }

      setBridgeSubmitted(true);

      if (isSubmittedTx(confirmation)) {
        notifyRelayApi(from.id, confirmation.transactionHash);
        trackBridgeEvent(route.data.id, confirmation.transactionHash);
      }

      const pending = savePendingTx(
        confirmation,
        !from?.solana && fromToken?.address === zeroAddress
          ? nativeTokenDecimalsTo18Decimals({
              amount: weiAmount,
              decimals: gasToken?.decimals ?? 18,
            })
          : weiAmount,
        BigInt(receive.data?.token.raw ?? "0"),
        route.data.id,
        route.data.id === RouteProvider.Lz
          ? lzDurationOverride(from, to, fromToken)
          : route.data.result.steps
              .filter((s) => isRouteWaitStep(s))
              .reduce((accum, s) => s.duration + accum, 0)
      );
      if (pending) addPendingTransaction(pending);

      watchTransaction(
        wagmiConfig,
        connection,
        initiatingChain,
        confirmation,
        (old, newConfirmation) => {
          if (!isConfirmedSuccessTx(newConfirmation)) {
            updateTransaction(old, newConfirmation);
          }

          if (
            isFailedCall(newConfirmation) ||
            isConfirmedFailedTx(newConfirmation)
          ) {
            let providerName = providerNames[pending!.provider];
            if (providerName.toLowerCase().endsWith(" bridge")) {
              providerName = "Native";
            }
            toast({
              title: "Bridge failed",
              description: `Your ${providerName} bridge from ${from.name} to ${to?.name} failed. Please check transaction status in your wallet`,
            });
          }

          if (isSubmittedTx(newConfirmation)) {
            if (pending?.provider === RouteProvider.Relay) {
              notifyRelayApi(
                initiatingChain.id,
                newConfirmation.transactionHash
              );
            }
          }
        }
      );
    } catch (e: any) {
      if (evmAddress && e.message.includes("User rejected account upgrade")) {
        addRejectedCallsUpdate(getAddress(evmAddress));
      }
      capabilities.refetch();
      console.log(e);
      setWaitingForBridgeSignature(false);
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
