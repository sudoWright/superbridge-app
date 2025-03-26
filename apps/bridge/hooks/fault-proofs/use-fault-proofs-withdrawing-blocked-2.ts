import { DeploymentDto, DeploymentType } from "@/codegen/model";
import { isOptimism } from "@/utils/deployments/is-mainnet";

import { useDeployments } from "../deployments/use-deployments";

const upgradeTimes: { [name: string]: Date | undefined } = {
  "op-sepolia": new Date("2025/03/21"),
  "ink-sepolia": new Date("2025/03/21"),
  "soneium-minato": new Date("2025/03/21"),
  optimism: new Date("2025/04/01"),
  ink: new Date("2025/04/01"),
  soneium: new Date("2025/04/01"),
  "unichain-sepolia": new Date("2025/04/01"),
  unichain: new Date("2025/04/08"),
};

const ONE_DAY = 1000 * 60 * 60 * 24;
const ONE_WEEK = ONE_DAY * 7;
const TWO_WEEKS = ONE_WEEK * 2;

const getFaultProofsUpgradeTime2 = (deployment: DeploymentDto | null) => {
  const upgradeTime = upgradeTimes[deployment?.name ?? ""];

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return null;
  return upgradeTime;
};

export const useFaultProofsUpgradeTime2 = (
  deployment: DeploymentDto | null
) => {
  return getFaultProofsUpgradeTime2(deployment);
};

export const useFaultProofsUpgradeWithdrawingBlocked2 = (
  deployment: DeploymentDto | null
) => {
  const upgradeTime = useFaultProofsUpgradeTime2(deployment);

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return false;
  // already happened
  // @ts-expect-error until we figure out how to detect this upgrade happened
  if (deployment?.contractAddresses.anchorStateRegistry) return false;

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

export const useRecentlyFaultProofUpgradedDeployments2 = () => {
  const deployments = useDeployments();

  return deployments.filter((d) => {
    const upgradeTime = getFaultProofsUpgradeTime2(d);
    if (!upgradeTime || !isOptimism(d)) return false;
    // hasn't upgraded yet
    // @ts-expect-error until we figure out how to detect this upgrade happened
    if (!d?.contractAddresses.anchorStateRegistry) return false;

    return (
      new Date().getTime() <
      upgradeTime.getTime() +
        (d.type === DeploymentType.mainnet ? TWO_WEEKS : ONE_WEEK)
    );
  });
};
