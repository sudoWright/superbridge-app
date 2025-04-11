import { useDeployment } from "@/hooks/deployments/use-deployment";

import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export const XterioBanner = () => {
  const deployment = useDeployment();

  if (deployment?.name !== "xterio-mainnet") {
    return null;
  }

  return (
    <Alert>
      <AlertTitle>Xterio BNB is shutting down</AlertTitle>
      <AlertDescription>
        <p>
          You will still be able to prove and finalize any pending withdrawals.
        </p>
      </AlertDescription>
    </Alert>
  );
};
