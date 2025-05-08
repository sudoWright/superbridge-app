import { Address, Chain, Hex } from "viem";
import { useConfig, useWalletClient } from "wagmi";

import { toast } from "@/components/ui/use-toast";
import { useBridgeState } from "@/state/bridge";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
} from "@/utils/guards";

import { useTokenBalances } from "../balances/use-token-balances";
import { useRouteGasEstimate } from "../bridge/use-route-gas-estimate";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useSelectedToken } from "../tokens/use-token";
import { watchTransaction } from "../use-activity-effects";
import { useInitiatingChain } from "../use-initiating-chain-id";
import { useSubmitTransactionEvm } from "../use-submit-transaction";
import { useAllowance } from "./use-allowance";
import { useApproveGasEstimate } from "./use-approve-gas-estimate";
import { useApproveTx } from "./use-approve-tx";

export function useApprove() {
  const route = useSelectedBridgeRoute();
  const allowance = useAllowance();
  const balances = useTokenBalances();
  const token = useSelectedToken();
  const config = useConfig();
  const wallet = useWalletClient();
  const chain = useInitiatingChain();
  const fees = useEstimateFeesPerGas(chain);
  const routeGasEstimate = useRouteGasEstimate(route.data);
  const submitTransaction = useSubmitTransactionEvm(chain);

  const setWaitingForApproveSignature =
    useBridgeState.useSetWaitingForApproveSignature();

  const setApproveConfirmation = useBridgeState.useSetApproveConfirmation();

  const gasEstimate = useApproveGasEstimate();

  const tx = useApproveTx(route.data);

  return async () => {
    if (!token?.address || !tx || !chain || !wallet.data || !gasEstimate)
      return;
    setWaitingForApproveSignature(true);
    try {
      const confirmation = await submitTransaction({
        data: tx.data as Hex,
        to: tx.to as Address,
        chain: chain as unknown as Chain,
        gas: BigInt(gasEstimate),
        ...(fees.data?.gasPrice
          ? {
              gasPrice: fees.data?.gasPrice,
            }
          : {
              maxFeePerGas: fees.data?.maxFeePerGas,
              maxPriorityFeePerGas: fees.data?.maxPriorityFeePerGas,
            }),
      });

      if (!confirmation) {
        return;
      }

      setApproveConfirmation(confirmation);

      watchTransaction(config, undefined, chain, confirmation, (old, newC) => {
        setApproveConfirmation(newC);

        if (isFailedCall(newC) || isConfirmedFailedTx(newC)) {
          toast({
            title: "Approval failed",
            description: "Please check transaction status in your wallet",
          });
        }

        if (isConfirmedSuccessTx(newC)) {
          setTimeout(() => {
            allowance.refetch();
            balances.refetch();

            if (routeGasEstimate.data?.needsRefreshAfterApprove) {
              routeGasEstimate.refetch();
            }
          }, 200);
        }
      });
    } catch {
      setApproveConfirmation(null);
    }
  };
}
