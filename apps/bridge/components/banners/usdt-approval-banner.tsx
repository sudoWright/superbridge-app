import { useBridgeGasEstimateStatus } from "@/hooks/bridge/use-bridge-gas-estimate";
import { useSelectedToken } from "@/hooks/tokens";
import { useTokenBalance } from "@/hooks/use-balances";
import { useWeiAmount } from "@/hooks/use-wei-amount";

import { IconUSDT } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export const UsdtApprovalBanner = () => {
  const token = useSelectedToken();
  const status = useBridgeGasEstimateStatus();
  const balance = useTokenBalance(token);
  const wei = useWeiAmount();

  if (
    token?.symbol === "USDT" &&
    status.data === false &&
    balance.data !== BigInt(0) &&
    wei <= balance.data
  ) {
    return (
      <a
        href="https://help.superbridge.app/en/articles/10349380-usdt-approvals"
        target="_blank"
      >
        <Alert>
          <IconUSDT className="w-7 mt-1 h-auto animate-wiggle-waggle" />
          <AlertTitle>Having trouble bridging USDT?</AlertTitle>
          <AlertDescription>
            <div className="text-foreground">
              You might need to reset your approval. Checkout the{" "}
              <span className="underline">Help Center article</span> for more
              information.
            </div>
          </AlertDescription>
        </Alert>
      </a>
    );
  }

  return null;
};
