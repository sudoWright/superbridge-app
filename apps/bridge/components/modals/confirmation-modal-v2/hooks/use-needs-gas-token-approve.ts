import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useIsArbitrumDeposit } from "@/hooks/use-withdrawing";

export const useNeedsGasTokenApprove = () => {
  const isArbitrumDeposit = useIsArbitrumDeposit();
  const deployment = useDeployment();

  return isArbitrumDeposit && !!deployment?.arbitrumNativeToken;
};
