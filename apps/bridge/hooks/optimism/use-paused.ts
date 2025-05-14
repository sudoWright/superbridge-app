import { Address } from "viem";
import { useReadContract } from "wagmi";

import { OptimismPortalAbi } from "@/abis/OptimismPortal";
import { DeploymentDto } from "@/codegen/model";
import { isOptimism } from "@/utils/deployments/is-mainnet";

export const usePaused = (deployment: DeploymentDto | null | undefined) => {
  const paused = useReadContract({
    chainId: deployment?.l1ChainId,
    functionName: "paused",
    abi: OptimismPortalAbi,
    address:
      deployment && isOptimism(deployment)
        ? (deployment?.contractAddresses.optimismPortal as Address)
        : undefined,
    query: {
      enabled: !!deployment,
    },
  });

  return paused.data;
};
