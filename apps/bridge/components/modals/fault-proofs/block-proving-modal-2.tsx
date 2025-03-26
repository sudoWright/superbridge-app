import { IconAlert } from "@/components/icons";
import { useDeploymentById } from "@/hooks/deployments/use-deployment-by-id";
import { useFaultProofsUpgradeTime2 } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { useChain } from "@/hooks/use-chain";
import { useModal } from "@/hooks/use-modal";

import { Button } from "../../ui/button";
import { Dialog, DialogContent } from "../../ui/dialog";

export const BlockProvingModal2 = () => {
  const modal = useModal("BlockProving2");

  const deployment = useDeploymentById(modal.data);
  const rollup = useChain(deployment?.l2ChainId);
  const faultProofsUpgradeTime2 = useFaultProofsUpgradeTime2(deployment);

  return (
    <Dialog open={modal.isOpen} onOpenChange={modal.close}>
      <DialogContent>
        <div className="flex flex-col gap-8 p-6">
          <div className="flex flex-col gap-4 pt-6">
            <div className="animate-bounce mx-auto">
              <IconAlert className="w-16 h-16" />
            </div>
            <h1 className="font-heading text-xl  text-left">
              {rollup?.name} Fault Proof upgrade
            </h1>
            <div className="text-xs text-left md:text-sm prose-sm  leading-relaxed  text-muted-foreground text-pretty">
              <p>
                The {rollup?.name} Fault Proof system has an upgrade targeted
                for {faultProofsUpgradeTime2?.toLocaleDateString()}.
              </p>
              <p>
                Any prove transactions sent now will need to be resubmitted
                after the upgrade.
              </p>
              <p>
                Please come back after the upgrade is complete to prove your
                withdrawal.
              </p>
              <p>
                Find out more in the{" "}
                <a
                  href="https://docs.optimism.io/notices/upgrade-13"
                  target="_blank"
                  className="text-foreground underline"
                >
                  Optimism documentation
                </a>
                .
              </p>
            </div>
          </div>

          <Button onClick={modal.close}>Ok</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
