import { useDeployment } from "@/hooks/deployments/use-deployment";

import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export const XterioBanner = () => {
  const deployment = useDeployment();

  if (true /* deployment?.name !== "xterio-mainnet" */) {
    return null;
  }

  return (
    <Alert>
      <AlertTitle>Xterio BNB is shutting down</AlertTitle>
      <AlertDescription>
        <p>Please use centralized exchanges to withdraw.</p>
        <div className="flex gap-1 mt-2.5">
          <Button asChild size={"xs"}>
            <a href="https://www.bybit.com" target="_blank">
              ByBit
            </a>
          </Button>

          <Button asChild size={"xs"}>
            <a href="https://www.bitget.com" target="_blank">
              Bitget
            </a>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};
