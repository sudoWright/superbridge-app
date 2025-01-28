import { DeploymentDto } from "@/codegen/model";
import { isOptimism } from "@/utils/deployments/is-mainnet";

import { useDeployments } from "../deployments/use-deployments";

const upgradeTimes: { [name: string]: Date | undefined } = {
  "world-chain": new Date("2025/01/23"),
  "world-chain-testnet": new Date("2025/01/16"),
  "shape-mainnet": new Date("2025/02/04"),
};

const getFaultProofsUpgradeTime = (deployment: DeploymentDto | null) => {
  const upgradeTime = upgradeTimes[deployment?.name ?? ""];

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return null;
  return upgradeTime;
};

export const useFaultProofsUpgradeTime = (deployment: DeploymentDto | null) => {
  return getFaultProofsUpgradeTime(deployment);
};

export const useFaultProofsWithdrawingBlocked = (
  deployment: DeploymentDto | null
) => {
  const upgradeTime = useFaultProofsUpgradeTime(deployment);

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return false;
  // already happened
  if (deployment?.contractAddresses.disputeGameFactory) return false;

  const now = new Date();
  if (
    now > upgradeTime || // upgrade is delayed
    now.getTime() > upgradeTime.getTime() - 1000 * 60 * 60 * 24 * 7 // 7 days to go
  ) {
    return true;
  }

  return false;
};

export const useRecentlyFaultProofUpgradedDeployments = () => {
  const deployments = useDeployments();

  return deployments.filter((d) => {
    const upgradeTime = getFaultProofsUpgradeTime(d);
    if (!upgradeTime || !isOptimism(d)) return false;
    if (!d?.contractAddresses.disputeGameFactory) return false;

    // show banner for two weeks
    return (
      new Date().getTime() < upgradeTime.getTime() + 1000 * 60 * 60 * 24 * 4
    );
  });
};
