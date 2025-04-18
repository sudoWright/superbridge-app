import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useFromChain, useToChain } from "@/hooks/use-chain";

import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export const XterioBanner = () => {
  const from = useFromChain();
  const to = useToChain();

  const xterioEth = 2702128;
  const xterioBnb = 112358;

  if (!from || !to) {
    return null;
  }

  if (
    [xterioBnb, xterioEth].includes(from.id) ||
    [xterioBnb, xterioEth].includes(to.id)
  ) {
    return (
      <Alert>
        <AlertTitle>Xterio is shutting down</AlertTitle>
        <AlertDescription>
          <p>
            Bridging to or from Xterio is disabled. You will still be able to
            prove and finalize any pending withdrawals.
          </p>

          <div className="flex gap-1 mt-2.5">
            <Button asChild size={"xs"}>
              <a
                href="https://xterio.gitbook.io/xterio/xterio-chain-migration"
                target="_blank"
              >
                More info
              </a>
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};
