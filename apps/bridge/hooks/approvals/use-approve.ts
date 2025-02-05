import { waitForTransactionReceipt } from "@wagmi/core";
import { Address, Chain, Hex } from "viem";
import { useConfig, useWalletClient } from "wagmi";

import { useBridgeState } from "@/state/bridge";

import { useTokenBalances } from "../balances/use-token-balances";
import { useRouteGasEstimate } from "../bridge/use-route-gas-estimate";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useSelectedToken } from "../tokens/use-token";
import { useInitiatingChain } from "../use-initiating-chain-id";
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
