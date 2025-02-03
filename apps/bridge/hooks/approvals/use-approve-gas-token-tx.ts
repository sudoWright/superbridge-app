import { Address, Hex, encodeFunctionData, maxUint256 } from "viem";

import { RouteResultDto } from "@/codegen/model";

import { APPROVE_ABI_WITHOUT_RETURN } from "../approvals/use-approve-tx";
import { useCustomGasTokenAddress } from "../custom-gas-token/use-custom-gas-token-address";
import { useDeployment } from "../deployments/use-deployment";
import { useFromChain } from "../use-chain";
import { useRequiredCustomGasTokenBalance } from "../use-required-custom-gas-token-balance";
import { useGasTokenApproveAddressForRoute } from "./use-approval-address-gas-token";

export function useApproveGasTokenTx(
  route: RouteResultDto | null
): { chainId: number; data: Hex; to: Address; value?: string } | null {
  const deployment = useDeployment();
  const gasTokenAddress = useCustomGasTokenAddress(deployment?.id);
  const from = useFromChain();
  const gasTokenApprovalAmount = useRequiredCustomGasTokenBalance();
  const approvalAddress = useGasTokenApproveAddressForRoute(route);

  if (!gasTokenAddress || !approvalAddress || !from || !gasTokenApprovalAmount)
    return null;

  const amount =
    deployment?.name === "onyx-6l1k4gho61-330c938426b7a744"
      ? maxUint256
      : gasTokenApprovalAmount;

  return {
    data: encodeFunctionData({
      abi: APPROVE_ABI_WITHOUT_RETURN,
      args: [approvalAddress, amount],
      functionName: "approve",
    }),
    to: gasTokenAddress,
    chainId: from.id,
  };
}
