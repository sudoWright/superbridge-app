import { useConfig, useWalletClient } from "wagmi";

import { toast } from "@/components/ui/use-toast";
import { useBridgeState } from "@/state/bridge";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
} from "@/utils/guards";

import { useTokenBalances } from "../balances/use-token-balances";
import { useCustomGasTokenAddress } from "../custom-gas-token/use-custom-gas-token-address";
import { useDeployment } from "../deployments/use-deployment";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { watchTransaction } from "../use-activity-effects";
import { useInitiatingChain } from "../use-initiating-chain-id";
import { useRequiredCustomGasTokenBalance } from "../use-required-custom-gas-token-balance";
import { useSubmitTransactionEvm } from "../use-submit-transaction";
import { useAllowanceGasToken } from "./use-allowance-gas-token";
import { useApprovalAddressGasToken } from "./use-approval-address-gas-token";
import { useApproveGasTokenGasEstimate } from "./use-approve-gas-token-gas-estimate";
import { useApproveGasTokenTx } from "./use-approve-gas-token-tx";

export function useApproveGasToken() {
  const config = useConfig();
  const deployment = useDeployment();
  const gasTokenAddress = useCustomGasTokenAddress(deployment?.id);
  const balances = useTokenBalances();
  const allowance = useAllowanceGasToken();
  const wallet = useWalletClient();
  const initiatingChain = useInitiatingChain();
  const fees = useEstimateFeesPerGas(initiatingChain);
  const gasTokenApprovalAmount = useRequiredCustomGasTokenBalance();
  const route = useSelectedBridgeRoute();
  const tx = useApproveGasTokenTx(route.data);
  const approvalAddress = useApprovalAddressGasToken();
  const estimate = useApproveGasTokenGasEstimate();
  const submitTransaction = useSubmitTransactionEvm(initiatingChain);

  const setApproveGasTokenConfirmation =
    useBridgeState.useSetApproveGasTokenConfirmation();
  const setWaitingForApproveGasTokenSignature =
    useBridgeState.useSetWaitingForApproveGasTokenSignature();

  return async () => {
    if (
      !gasTokenAddress ||
      !approvalAddress ||
      !gasTokenApprovalAmount ||
      !wallet.data ||
      !tx ||
      !estimate ||
      !initiatingChain
    ) {
      return;
    }

    setWaitingForApproveGasTokenSignature(true);

    try {
      const confirmation = await submitTransaction({
        ...tx,
        value: BigInt(tx.value ?? "0"),
        gas: BigInt(estimate),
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

      setApproveGasTokenConfirmation(confirmation);

      watchTransaction(
        config,
        undefined,
        initiatingChain,
        confirmation,
        (oldC, newC) => {
          setApproveGasTokenConfirmation(newC);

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
            }, 200);
          }
        }
      );
    } catch {
      setApproveGasTokenConfirmation(null);
    }
  };
}
