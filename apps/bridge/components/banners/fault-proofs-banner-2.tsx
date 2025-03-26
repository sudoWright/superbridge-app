import clsx from "clsx";

import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useFaultProofsWithdrawingBlocked } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useFaultProofsUpgradeWithdrawingBlocked2 } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { useChain } from "@/hooks/use-chain";
import { useIsWidget } from "@/hooks/use-is-widget";

import { IconAlert } from "../icons";
import { NetworkIcon } from "../network-icon";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export const FaultProofsBanner2 = () => {
  const isWidget = useIsWidget();
  const deployment = useDeployment();
  const rollup = useChain(deployment?.l2ChainId);
  const faultProofsWithdrawingBlocked2 =
    useFaultProofsUpgradeWithdrawingBlocked2(deployment);

  if (!faultProofsWithdrawingBlocked2) {
    return null;
  }

  return (
    <Alert
      className={clsx("flex gap-3 md:pl-5", isWidget && "bg-muted shadow-none")}
    >
      <div className="relative drop-shadow-lg w-8 h-8 shrink-0 mr-1.5">
        <NetworkIcon chain={rollup} className="h-8 w-8 rounded-sm shrink-0" />
        <IconAlert className="w-5 h-5 animate-wiggle-waggle origin-center absolute -bottom-0.5 -right-2" />
      </div>

      <div className="flex items-start justify-between gap-6 w-full">
        <div>
          <AlertTitle>{rollup?.name} Fault Proof upgrade</AlertTitle>
          <AlertDescription className="text-foreground opacity-60">
            Withdrawals from {rollup?.name} via the Native Bridge are paused
            until after the upgrade is complete.
          </AlertDescription>
        </div>
        <Button
          // variant={"secondary"}
          size={"xs"}
          className="ml-auto"
          asChild
        >
          <a href="https://docs.optimism.io/notices/upgrade-13" target="_blank">
            More
          </a>
        </Button>
      </div>
    </Alert>
  );
};
