import { DeploymentDto } from "@/codegen/model";
import {
  useFaultProofsUpgradeTime,
  useRecentlyFaultProofUpgradedDeployments,
} from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked";
import {
  useFaultProofsUpgradeTime2,
  useRecentlyFaultProofUpgradedDeployments2,
} from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { useChain } from "@/hooks/use-chain";

import { IconAlert } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

const ChainName = ({ deployment }: { deployment: DeploymentDto }) => {
  const rollup = useChain(deployment.l2ChainId);
  const faultProofsUpgradeTime = useFaultProofsUpgradeTime(deployment);
  const faultProofsUpgradeTime2 = useFaultProofsUpgradeTime2(deployment);

  return (
    <li className="">
      {rollup?.name} reset{" "}
      {(
        faultProofsUpgradeTime || faultProofsUpgradeTime2
      )?.toLocaleDateString()}
    </li>
  );
};

export const FaultProofsWithdrawalsResetBanner = ({
  className,
}: {
  className?: string;
}) => {
  const recentlyFaultProofUpgradedDeployments =
    useRecentlyFaultProofUpgradedDeployments();
  const recentlyFaultProofUpgradedDeployments2 =
    useRecentlyFaultProofUpgradedDeployments2();

  if (
    recentlyFaultProofUpgradedDeployments.length === 0 &&
    recentlyFaultProofUpgradedDeployments2.length === 0
  ) {
    return null;
  }

  return (
    <Alert className="pl-12 pr-6 !py-6">
      <IconAlert className="h-6 w-6 shrink-0 ml-3.5 mt-1.5" />

      <AlertTitle className="md:ml-4">Fault Proof Upgrades</AlertTitle>

      <AlertDescription className="md:ml-4">
        <div className="prose prose-sm py-4">
          <p className="text-xs text-foreground">
            Pending withdrawals from the following chains were reset due fault
            proof system upgrades:
          </p>

          <ul className="text-xs text-foreground list-outside">
            {recentlyFaultProofUpgradedDeployments.map((d) => (
              <ChainName key={d.id} deployment={d} />
            ))}
            {recentlyFaultProofUpgradedDeployments2.map((d) => (
              <ChainName key={d.id} deployment={d} />
            ))}
          </ul>

          <p className="text-xs text-foreground">
            Recently proved withdrawals will need to be reproven.
          </p>
        </div>
        <Button asChild size="xs">
          <a
            href="https://help.superbridge.app/en/articles/9759328-fault-proof-upgrade"
            target="_blank"
          >
            More info
          </a>
        </Button>
      </AlertDescription>
    </Alert>
  );
};
