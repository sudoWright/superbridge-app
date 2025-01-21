import { waitForTransactionReceipt } from "@wagmi/core";
import { Address, Chain, Hex } from "viem";
import { useConfig, useWalletClient } from "wagmi";

import { useBridgeState } from "@/state/bridge";

import { useRouteGasEstimate } from "../bridge/use-route-gas-estimate";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useSelectedToken } from "../tokens/use-token";
import { useTokenBalances } from "../use-balances";
import { useChain, useFromChain, useToChain } from "../use-chain";
import { useIsOptimismForcedWithdrawal } from "../use-withdrawing";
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
  const from = useFromChain();
  const to = useToChain();
  const isOptimismForcedWithdrawal = useIsOptimismForcedWithdrawal();
  const chain = useChain(isOptimismForcedWithdrawal ? to?.id : from?.id);
  const fees = useEstimateFeesPerGas(chain?.id);
  const routeGasEstimate = useRouteGasEstimate(route.data);

  const setWaitingForApproveSignature =
    useBridgeState.useSetWaitingForApproveSignature();

  const setApproveHash = useBridgeState.useSetApproveTransactionHash();

  const gasEstimate = useApproveGasEstimate();

  const tx = useApproveTx(route.data);

  return async () => {
    if (!token?.address || !tx || !chain || !wallet.data || !gasEstimate)
      return;
    setWaitingForApproveSignature(true);
    try {
      const hash = await wallet.data.sendTransaction({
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
      setApproveHash(hash);
      await waitForTransactionReceipt(config, {
        hash,
        chainId: chain.id,
        pollingInterval: 2_000,
        timeout: 60_000,
      });
      return hash;
    } catch {
      setWaitingForApproveSignature(false);
    } finally {
      setTimeout(() => {
        allowance.refetch();
        balances.refetch();

        if (routeGasEstimate.data?.needsRefreshAfterApprove) {
          routeGasEstimate.refetch();
        }
      }, 200);
    }
  };
}
