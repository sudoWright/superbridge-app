import { useTranslation } from "react-i18next";

import { IconAlert } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useCancelBridge } from "@/hooks/bridge/use-cancel-bridge";
import { useDismissAlert } from "@/hooks/bridge/use-dismiss-alert";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useFaultProofsUpgradeTime } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useChain } from "@/hooks/use-chain";
import { useModalsState } from "@/state/modals";

export const FaultProofsModal = () => {
  const onProceed = useDismissAlert("fault-proofs");
  const onCancel = useCancelBridge();
  const open = useModalsState.useAlerts().includes("fault-proofs");
  const deployment = useDeployment();
  const rollup = useChain(deployment?.l2ChainId);
  const ugpradeTime = useFaultProofsUpgradeTime(deployment);

  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent>
        <div className="flex flex-col gap-8 p-6">
          <div className="flex flex-col gap-4 pt-6">
            <div className="animate-bounce mx-auto">
              <IconAlert className="w-16 h-16" />
            </div>
            <h1 className="font-heading text-xl text-center">
              {rollup?.name} Fault Proof upgrade
            </h1>
            <div className="text-xs text-left md:text-sm prose-sm  leading-relaxed  text-muted-foreground text-pretty">
              <p>
                The {rollup?.name} Fault Proof upgrade has been targeted for{" "}
                {ugpradeTime?.toLocaleDateString()}.
              </p>
              <p>
                Withdrawing via Superbridge is blocked until this upgrade is
                done.
              </p>
              <p>
                Any in-flight withdrawals should be finalized before the upgrade
                is complete, otherwise they will need to be reproven.
              </p>
              <p>
                Find out more in our{" "}
                <a
                  href="https://help.superbridge.app/en/articles/9759328-fault-proof-upgrade"
                  target="_blank"
                  className="text-foreground underline"
                >
                  Help Center
                </a>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button onClick={onCancel}>{t("noGasModal.goBack")}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
