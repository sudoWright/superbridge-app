import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

import { DeploymentFamily } from "@/codegen/model";
import { IconSimpleGas } from "@/components/icons";
import { NetworkIcon } from "@/components/network-icon";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCancelBridge } from "@/hooks/bridge/use-cancel-bridge";
import { useIsCctpRoute } from "@/hooks/cctp/use-is-cctp-route";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useToNativeToken } from "@/hooks/tokens/use-native-token";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useIsWithdrawal } from "@/hooks/use-withdrawing";

export const NoGasModal = ({ onNext }: { onNext: () => void }) => {
  const cancelBridge = useCancelBridge();

  const { t } = useTranslation();

  const withdrawing = useIsWithdrawal();
  const isCctp = useIsCctpRoute();
  const from = useFromChain();
  const to = useToChain();
  const token = useSelectedToken();
  const deployment = useDeployment();
  const toNativeToken = useToNativeToken();

  const common = {
    from: from?.name,
    to: to?.name,
    gas: toNativeToken?.symbol,
    symbol: token?.symbol,
    token: token?.name,
  };

  const description = match({
    isCctp,
    withdrawing,
    family: deployment?.family,
  })
    .with({ withdrawing: false }, () =>
      t("confirmationModal.noGas.depositing", common)
    )
    .with({ isCctp: true }, () => t("confirmationModal.noGas.cctp", common))
    .with({ withdrawing: true, family: DeploymentFamily.optimism }, () =>
      t("confirmationModal.noGas.opWithdrawing", common)
    )
    .with({ withdrawing: true, family: DeploymentFamily.arbitrum }, () =>
      t("confirmationModal.noGas.arbWithdrawing", common)
    )
    .otherwise(() => null);

  return (
    <div>
      <DialogHeader className="items-center p-6 md:p-8 pb-4 md:pb-4">
        <div className="relative">
          <NetworkIcon chain={to} className="h-24 w-24 rounded-2xl mb-4" />
          <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3">
            <div className="bg-primary px-4 py-2 rounded-full origin-center animate-confirmation-wiggle">
              <IconSimpleGas className="w-6 h-6 fill-primary-foreground" />
            </div>
          </div>
        </div>
        <DialogTitle className="text-xl text-center">
          {t("confirmationModal.noGas.youNeedGasOn", common)}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          {description}
        </DialogDescription>
        <Button asChild size={"xs"} variant={"secondary"} className="mt-2">
          <a
            href="https://help.superbridge.app/en/articles/10503019-transaction-fees"
            target="_blank"
          >
            {t("general.learnMore")}
          </a>
        </Button>
      </DialogHeader>
      <DialogFooter className="pt-8 gap-2">
        <Button onClick={cancelBridge}>
          {t("confirmationModal.goBack", common)}
        </Button>

        <Button
          variant={"ghost"}
          onClick={onNext}
          size={"xs"}
          className="mx-auto"
        >
          <span>{t("confirmationModal.proceedAnyway")}</span>
        </Button>
      </DialogFooter>
    </div>
  );
};
