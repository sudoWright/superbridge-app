import { IconAlert } from "@/components/icons";
import { useDeploymentById } from "@/hooks/deployments/use-deployment-by-id";
import { useChain } from "@/hooks/use-chain";
import { useModal } from "@/hooks/use-modal";

import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";

export const BlockProveFinalisePausedModal = () => {
  const modal = useModal("BlockProveFinalisePaused");

  const deployment = useDeploymentById(modal.data);
  const rollup = useChain(deployment?.l2ChainId);

  return (
    <Dialog open={modal.isOpen} onOpenChange={modal.close}>
      <DialogContent>
        <div className="flex flex-col gap-8 p-6">
          <div className="flex flex-col gap-4 pt-6">
            <div className="animate-bounce mx-auto">
              <IconAlert className="w-16 h-16" />
            </div>
            <h1 className="font-heading text-xl  text-left">
              Withdrawals paused
            </h1>
            <div className="text-xs text-left md:text-sm prose-sm  leading-relaxed  text-muted-foreground text-pretty">
              <p>
                Proving and finalizing in flight withdrawals from {rollup?.name}{" "}
                have been temporarily paused.
              </p>

              <p>
                Please try again in ~20 minutes or check the{" "}
                <a
                  href="https://docs.optimism.io/notices/superchain-withdrawal-pause-test"
                  target="_blank"
                  className="text-foreground underline"
                >
                  Optimism docs
                </a>{" "}
                for up to date timelines.
              </p>
            </div>
          </div>

          <Button onClick={modal.close}>Ok</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
