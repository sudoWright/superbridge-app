import { useDeployment } from "../deployments/use-deployment";

export const useBridgeDisabled = () => {
  const deployment = useDeployment();

  return deployment?.name === "soonchain-sepolia--b8314c47753e61c1";
};
