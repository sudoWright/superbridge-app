import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useDebounce } from "use-debounce";

import { ChainDto } from "@/codegen/model";
import * as defaultAddresses from "@/constants/default-addresses";
import { useConfigState } from "@/state/config";
import { useHyperlaneState } from "@/state/hyperlane";
import { useSettingsState } from "@/state/settings";

import { bridgeControllerGetBridgeRoutesV2 } from "../../codegen";
import { useArbitrumDepositGasPrice } from "../arbitrum/use-arbitrum-gas-costs";
import { useRecipient, useSender } from "../recipient/use-recipient";
import { useDestinationToken, useSelectedToken } from "../tokens/use-token";
import { useFromChain, useToChain } from "../use-chain";
import { useGraffiti } from "../use-graffiti";
import { useHasSlippageSetting } from "../use-has-slippage-setting";
import { useHost } from "../use-metadata";
import { useWeiAmount } from "../use-wei-amount";
import { useSvmAddress } from "../wallets/use-svm-address";

const useDefaultAddress = (chain: ChainDto | null) => {
  if (!chain) return "";
  if (chain.solana) return defaultAddresses.svm;
  return defaultAddresses.evm;
};

const useSenderAddress = () => {
  const sender = useSender();
  const defaultSender = useDefaultAddress(useFromChain());

  return sender || defaultSender;
};

const useRecipientAddress = () => {
  const recipient = useRecipient();
  const defaultRecipient = useDefaultAddress(useToChain());

  return recipient || defaultRecipient;
};

export const useBridgeRoutes = () => {
  const from = useFromChain();
  const to = useToChain();
  const solanaAccount = useSvmAddress();
  const host = useHost();
  const router = useRouter();

  const recipient = useRecipientAddress();
  const sender = useSenderAddress();

  const fromToken = useSelectedToken();
  const toToken = useDestinationToken();
  const forceViaL1 = useConfigState.useForceViaL1();
  const hyperlaneCustomRoutesId = useHyperlaneState.useCustomRoutesId();
  const hasSlippageSetting = useHasSlippageSetting();
  const slippage = useSettingsState.useSlippage();
  const arbitrumFromGasPrice = useArbitrumDepositGasPrice(from);
  const arbitrumToGasPrice = useArbitrumDepositGasPrice(to);

  const fromTokenAddress = fromToken?.address;
  const toTokenAddress = toToken?.address;
  const fromTokenDecimals = fromToken?.decimals;
  const toTokenDecimals = toToken?.decimals;
  const toTokenIsSpl2022 = toToken?.isSpl2022;
  const fromTokenIsSpl2022 = fromToken?.isSpl2022;
  const graffiti = useGraffiti();

  const [weiAmount] = useDebounce(useWeiAmount(), 300);

  const routes = useQuery({
    queryKey: [
      "useBridgeRoutes",
      weiAmount.toString(),
      from?.id.toString() ?? "",
      to?.id.toString() ?? "",
      fromTokenAddress ?? "",
      toTokenAddress ?? "",
      fromTokenDecimals,
      toTokenDecimals,
      fromTokenIsSpl2022,
      toTokenIsSpl2022,
      recipient,
      sender,
      arbitrumFromGasPrice.toString(),
      arbitrumToGasPrice.toString(),
      graffiti,
      forceViaL1,
      solanaAccount,
      host,
      hyperlaneCustomRoutesId,
      router.query.hyperlaneWarpRoutes,
      hasSlippageSetting ? slippage : undefined,
      fromToken?.hyperlane?.router,
      toToken?.hyperlane?.router,

      fromToken?.opBridgedUsdc?.adapter,
      fromToken?.lz?.adapter,
      fromToken?.sky?.bridge,
    ],
    queryFn: () => {
      if (!weiAmount || !from || !to || !fromTokenAddress || !toTokenAddress) {
        return null;
      }

      return bridgeControllerGetBridgeRoutesV2({
        host,
        hyperlaneCustomRoutesId:
          hyperlaneCustomRoutesId ||
          (router.query.hyperlaneWarpRoutes as string | undefined),
        amount: weiAmount.toString(),
        fromChainId: from?.id.toString() ?? "",
        toChainId: to?.id.toString() ?? "",
        fromTokenAddress: fromTokenAddress ?? "",
        toTokenAddress: toTokenAddress ?? "",
        fromTokenDecimals: fromTokenDecimals ?? 0,
        toTokenDecimals: toTokenDecimals ?? 0,
        fromTokenIsSpl2022,
        toTokenIsSpl2022,
        fromGasPrice: arbitrumFromGasPrice.toString(),
        toGasPrice: arbitrumToGasPrice.toString(),
        graffiti,
        recipient,
        sender,
        slippage: hasSlippageSetting ? slippage : undefined,
        forceViaL1,

        hyperlane:
          fromToken?.hyperlane && toToken?.hyperlane
            ? {
                from: fromToken.hyperlane,
                to: toToken.hyperlane,
              }
            : undefined,
        opBridgedUsdcAdapter: fromToken?.opBridgedUsdcV2?.[to?.id ?? 0],
        skyBridge: fromToken?.sky?.bridge,
        ccip:
          fromToken?.ccip && toToken?.ccip
            ? {
                fromPool: fromToken.ccip.pool,
                toPool: toToken.ccip.pool,
              }
            : undefined,

        lz:
          fromToken?.lz?.adapter && toToken?.lz?.adapter
            ? {
                fromAdapter: fromToken.lz.adapter,
                toAdapter: toToken.lz.adapter,
              }
            : undefined,
        lzV2:
          fromToken?.lzV2 && toToken?.lzV2
            ? {
                from: fromToken.lzV2,
                to: toToken.lzV2,
              }
            : undefined,
      });
    },
    placeholderData: (previousData) =>
      !weiAmount || !from || !to || !fromTokenAddress || !toTokenAddress
        ? null
        : previousData,
    enabled:
      !!weiAmount && !!from && !!to && !!fromTokenAddress && !!toTokenAddress,
  });

  return {
    isLoading: routes.isFetching,
    data: routes.data?.data ?? null,
    refetch: routes.refetch,
  };
};
