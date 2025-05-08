import { useAllowance } from "@/hooks/approvals/use-allowance";
import { useWeiAmount } from "@/hooks/use-wei-amount";
import { useBridgeState } from "@/state/bridge";

export const useApproved = () => {
  const allowance = useAllowance();
  const bridgeSubmitted = useBridgeState.useBridgeSubmitted();
  const weiAmount = useWeiAmount();

  if (bridgeSubmitted) {
    return true;
  }

  return typeof allowance.data !== "undefined" && allowance.data >= weiAmount;
};
