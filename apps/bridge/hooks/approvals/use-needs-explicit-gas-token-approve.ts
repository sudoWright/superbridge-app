import { useSelectedBridgeRoute } from "@/hooks/routes/use-selected-bridge-route";
import { isRouteQuote } from "@/utils/guards";

import { useSupportsSendCalls } from "../use-is-contract-account";
import { useApproveGasTokenTx } from "./use-approve-gas-token-tx";

export const useNeedsExplicitGasTokenApprove = () => {
  const route = useSelectedBridgeRoute();
  const supportsSendCalls = useSupportsSendCalls();
  const approveTx = useApproveGasTokenTx(route.data);

  if (!isRouteQuote(route.data?.result)) return false;
  if (supportsSendCalls) return false;
  return !!approveTx;
};
