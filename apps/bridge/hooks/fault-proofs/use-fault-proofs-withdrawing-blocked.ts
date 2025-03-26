import { DeploymentDto, DeploymentType } from "@/codegen/model";
import { isOptimism } from "@/utils/deployments/is-mainnet";

import { useDeployments } from "../deployments/use-deployments";

const upgradeTimes: { [name: string]: Date | undefined } = {
  "world-chain": new Date("2025/01/23"),
  "world-chain-testnet": new Date("2025/01/16"),
  "shape-mainnet": new Date("2025/02/04"),
  "shape-testnet": new Date("2025/02/03"),
  "zora-sepolia": new Date("2025/02/27"),
};

const ONE_DAY = 1000 * 60 * 60 * 24;
const ONE_WEEK = ONE_DAY * 7;
const TWO_WEEKS = ONE_WEEK * 2;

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
    now.getTime() >
      upgradeTime.getTime() -
        (deployment.type === DeploymentType.mainnet ? ONE_WEEK : ONE_DAY)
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
    // hasn't upgraded yet
    if (!d?.contractAddresses.disputeGameFactory) return false;

    return (
      new Date().getTime() <
      upgradeTime.getTime() +
        (d.type === DeploymentType.mainnet ? TWO_WEEKS : ONE_WEEK)
    );
  });
};
