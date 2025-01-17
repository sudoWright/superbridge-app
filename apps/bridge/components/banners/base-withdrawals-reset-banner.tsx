import clsx from "clsx";

import { DeploymentDto } from "@/codegen/model";
import { useFaultProofsUpgradeTime } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useChain } from "@/hooks/use-chain";

import { IconAlert } from "../icons";
import { Alert } from "../ui/alert";

export const FaultProofsWithdrawalsResetBanner = ({
  deployment,
  className,
}: {
  deployment: DeploymentDto;
  className?: string;
}) => {
  const rollup = useChain(deployment.l2ChainId);
  const faultProofsUpgradeTime = useFaultProofsUpgradeTime(deployment);
  return (
    <Alert
      variant={"horizontal"}
      className={clsx("flex items-start gap-4", className)}
    >
      <div className="animate-wiggle-waggle drop-shadow-lg">
        <IconAlert className="h-8 w-8 shrink-0" />
      </div>
      <div className="prose">
        <p className="text-xs text-foreground">
          Pending withdrawals from {rollup?.name} were reset on{" "}
          {faultProofsUpgradeTime?.toLocaleDateString()} following activation of
          the fault proof upgrade. Recently proved withdrawals will need to be
          reproven.
        </p>
        <p className="text-xs">
          <a
            href="https://help.superbridge.app/en/articles/9759328-fault-proof-upgrade"
            target="_blank"
            className="cursor-pointer hover:underline text-muted-foreground"
          >
            More info
          </a>
        </p>
      </div>
    </Alert>
  );
};
