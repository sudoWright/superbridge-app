import { useAllowanceGasToken } from "@/hooks/approvals/use-allowance-gas-token";
import { useRequiredCustomGasTokenBalance } from "@/hooks/use-required-custom-gas-token-balance";
import { useBridgeState } from "@/state/bridge";

export const useApprovedGasToken = () => {
  const bridgeSubmitted = useBridgeState.useBridgeSubmitted();
  const gasTokenAllowance = useAllowanceGasToken();
  const requiredCustomGasTokenBalance = useRequiredCustomGasTokenBalance();

  if (bridgeSubmitted) {
    return true;
  }

  if (
    typeof gasTokenAllowance.data === "undefined" ||
    !requiredCustomGasTokenBalance
  ) {
    return false;
  }

  return gasTokenAllowance.data >= requiredCustomGasTokenBalance;
};
