import { useQuery } from "@tanstack/react-query";
import { isPresent } from "ts-is-present";

import { bridgeControllerGetGasEstimate } from "@/codegen/index";
import { RouteResultDto } from "@/codegen/model";
import { isRouteQuote } from "@/utils/guards";

import { useIsAcrossRoute } from "../across/use-is-across-route";
import { useApproveGasTokenTx } from "../approvals/use-approve-gas-token-tx";
import { useApproveTx } from "../approvals/use-approve-tx";
import { useHasInsufficientBalance } from "../balances/use-has-insufficient-balance";
import { useIsCctpRoute } from "../cctp/use-is-cctp-route";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useIsHyperlaneRoute } from "../hyperlane/use-is-hyperlane-route";
import { useIsLzRoute } from "../lz/use-is-lz-route";
import { useSender } from "../recipient/use-recipient";
import { useInitiatingChain } from "../use-initiating-chain-id";
import { useHost } from "../use-metadata";
import { useWeiAmount } from "../use-wei-amount";

const useTenderlyGasPrice = () => {
  const gasPrice = useEstimateFeesPerGas(useInitiatingChain());

  if (gasPrice.data?.gasPrice) {
    return { gasPrice: gasPrice.data.gasPrice.toString() };
  }

  if (gasPrice.data && "maxFeePerGas" in gasPrice.data) {
    return { gasPrice: gasPrice.data.maxFeePerGas!.toString() };
  }

  return {};
};

export const useRouteGasEstimate = (route: RouteResultDto | null) => {
  const host = useHost();
  const gasTokenApprovalTx = useApproveGasTokenTx(route);
  const approvalTx = useApproveTx(route);
  const isAcross = useIsAcrossRoute();
  const isCctp = useIsCctpRoute();
  const isHyperlane = useIsHyperlaneRoute();
  const isLz = useIsLzRoute();
  const weiAmount = useWeiAmount();

  const hasInsufficientBalance = useHasInsufficientBalance();

  const initiatingTransaction =
    !!weiAmount && route?.result && isRouteQuote(route.result)
      ? route.result.initiatingTransaction
      : null;

  const gasPrice = useTenderlyGasPrice();

  const sender = useSender();

  const a = useQuery({
    queryKey: [
      "useRouteGasEstimate",
      gasTokenApprovalTx?.chainId,
      gasTokenApprovalTx?.to,
      gasTokenApprovalTx?.data,
      gasTokenApprovalTx?.value,
      approvalTx?.chainId,
      approvalTx?.to,
      approvalTx?.data,
      approvalTx?.value,
      initiatingTransaction?.chainId,
      initiatingTransaction?.to,
      initiatingTransaction?.data,
      initiatingTransaction?.value,
      gasPrice.gasPrice,
      hasInsufficientBalance,
      sender,
    ],
    queryFn: async () => {
      if (!initiatingTransaction) return null;

      const transactions = [
        gasTokenApprovalTx
          ? {
              ...gasTokenApprovalTx,
              gasPrice: gasPrice.gasPrice,
            }
          : null,
        approvalTx
          ? {
              ...approvalTx,
              gasPrice: gasPrice.gasPrice,
            }
          : null,
        {
          ...initiatingTransaction,
          chainId: parseInt(initiatingTransaction.chainId),
          gasPrice: gasPrice.gasPrice,
        },
      ].filter(isPresent);

      if (hasInsufficientBalance || !sender) {
        return {
          success: false,
          needsRefreshAfterApprove: false,
          estimates: transactions.map((tx, index) => ({
            limit:
              index === transactions.length - 1
                ? isAcross
                  ? 100_000
                  : isCctp
                    ? 110_000
                    : isHyperlane
                      ? 300_000
                      : isLz
                        ? 350_000
                        : 500_000
                : 500_000,
            chainId: tx.chainId,
          })),
        };
      }

      const result = await bridgeControllerGetGasEstimate({
        from: sender,
        domain: host,
        transactions,
      });

      return result.data;
    },
  });

  return a;
};
