import { useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

import { IconTime, IconWallet } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIsCctpRoute } from "@/hooks/cctp/use-is-cctp-route";
import { useDeploymentChains } from "@/hooks/deployments/use-deployment-chains";
import { useHelpCenterLinkByProvider } from "@/hooks/help/use-help-center-link";
import { useSelectedBridgeRoute } from "@/hooks/routes/use-selected-bridge-route";
import { useSelectedToken } from "@/hooks/tokens";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useApproxTotalBridgeTime } from "@/hooks/use-transfer-time";
import { useTransformPeriodText } from "@/hooks/use-transform-period-text";
import {
  useIsArbitrumWithdrawal,
  useIsOptimismWithdrawal,
} from "@/hooks/use-withdrawing";

export function NeedsExtraTransactions({ onNext }: { onNext: () => void }) {
  const { t } = useTranslation();
  const transformPeriodText = useTransformPeriodText();

  const to = useToChain();
  const from = useFromChain();
  const token = useSelectedToken();
  const deploymentChains = useDeploymentChains();

  const common = {
    from: from?.name,
    to: to?.name,
    base: deploymentChains?.l1.name,
    rollup: deploymentChains?.l2.name,
    symbol: token?.symbol,
  };

  const [checkbox1, setCheckbox1] = useState(false);
  const [checkbox2, setCheckbox2] = useState(false);
  const [checkbox3, setCheckbox3] = useState(false);

  const isOptimismWithdrawal = useIsOptimismWithdrawal();
  const isArbitrumWithdrawal = useIsArbitrumWithdrawal();
  const isCctp = useIsCctpRoute();
  const totalBridgeTime = useApproxTotalBridgeTime();
  const selectedBridgeRoute = useSelectedBridgeRoute();

  const description = match({
    isCctp,
    isOptimismWithdrawal,
    isArbitrumWithdrawal,
  })
    .with({ isCctp: true }, () =>
      transformPeriodText(
        "confirmationModal.extraTransactions.cctpDescription",
        common,
        totalBridgeTime.data
      )
    )
    .with({ isOptimismWithdrawal: true }, () =>
      transformPeriodText(
        "confirmationModal.extraTransactions.opWithdrawal",
        common,
        totalBridgeTime.data
      )
    )
    .with({ isArbitrumWithdrawal: true }, () =>
      transformPeriodText(
        "confirmationModal.extraTransactions.arbWithdrawal",
        common,
        totalBridgeTime.data
      )
    )

    .otherwise(() => null);

  const allChecked = checkbox1 && checkbox2 && checkbox3;

  const helpCenterLink = useHelpCenterLinkByProvider(
    selectedBridgeRoute.data?.id
  );

  return (
    <div>
      <DialogHeader className="items-center p-6 md:p-8">
        <div className="flex gap-1 pb-4">
          <div className="bg-primary text-primary-foreground font-heading px-6 py-4 rounded-full flex items-center gap-2">
            <IconWallet className="fill-primary-foreground w-6 h-6" />
            <span>×{isOptimismWithdrawal ? 3 : 2}</span>
          </div>
          <div className="bg-primary text-primary-foreground font-heading px-6 py-4 rounded-full flex items-center gap-2">
            <IconTime className="fill-primary-foreground w-6 h-6" />
            <span>
              {totalBridgeTime.data?.value} {totalBridgeTime.data?.period}
            </span>
          </div>
        </div>
        <DialogTitle className="text-xl text-center">
          {t("confirmationModal.extraTransactions.title")}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          {description}
        </DialogDescription>
        <Button asChild size={"xs"} variant={"secondary"} className="mt-2">
          <a href={helpCenterLink ?? ""} target="_blank">
            {t("general.learnMore")}
          </a>
        </Button>
      </DialogHeader>
      <div className="px-6 md:px-8 flex flex-col items-center justify-center gap-2">
        <h3 className="text-sm font-heading text-center">
          {t("confirmationModal.extraTransactions.checkboxTitle")}
        </h3>

        <div className="flex gap-2 items-center text-xs bg-muted p-4 w-full rounded-lg">
          <Checkbox
            id="1"
            checked={checkbox1}
            onCheckedChange={(c) => setCheckbox1(c as boolean)}
            className="mt-0.5"
          />
          <label htmlFor="1" className="text-xs text-foreground ">
            {t("confirmationModal.extraTransactions.checkbox1", {
              ...common,
              count: isOptimismWithdrawal ? 2 : 1,
            })}
          </label>
        </div>
        <div className="flex gap-2 items-center text-xs bg-muted p-4 w-full rounded-lg">
          <Checkbox
            id="2"
            checked={checkbox2}
            onCheckedChange={(c) => setCheckbox2(c as boolean)}
            className="mt-0.5"
          />
          <label htmlFor="2" className="text-xs text-foreground ">
            {t("confirmationModal.extraTransactions.checkbox2")}
          </label>
        </div>
        <div className="flex gap-2 items-center text-xs bg-muted p-4 w-full rounded-lg">
          <Checkbox
            id="3"
            checked={checkbox3}
            onCheckedChange={(c) => setCheckbox3(c as boolean)}
            className="mt-0.5"
          />
          <label htmlFor="3" className="text-xs text-foreground ">
            {t("confirmationModal.extraTransactions.checkbox3")}
          </label>
        </div>
      </div>
      <DialogFooter className="pt-4">
        <Button disabled={!allChecked} onClick={onNext}>
          {allChecked ? t("buttons.continue") : t("buttons.completeChecks")}
        </Button>
      </DialogFooter>
    </div>
  );
}
