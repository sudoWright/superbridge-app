import { useTranslation } from "react-i18next";

import { IconSpinner } from "@/components/icons";
import { LineItem, useTimer } from "@/components/transaction-line-item";
import { Button } from "@/components/ui/button";
import { useApprove } from "@/hooks/approvals/use-approve";
import { useApproveGasEstimate } from "@/hooks/approvals/use-approve-gas-estimate";
import { useNeedsExplicitApprove } from "@/hooks/approvals/use-needs-explicit-approve";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useIsOptimismForcedWithdrawal } from "@/hooks/use-withdrawing";
import { useBridgeState } from "@/state/bridge";
import { newMockConfirmedTx } from "@/types/transaction";

import { useApproved } from "./hooks/use-approved";

export const ApproveButton = () => {
  const approve = useApprove();
  const { t } = useTranslation();
  const approveGasEstimate = useApproveGasEstimate();
  const fromToken = useSelectedToken();
  const from = useFromChain();
  const to = useToChain();
  const approved = useApproved();
  const needsExplicitApprove = useNeedsExplicitApprove();
  const isOptimismForcedWithdrawal = useIsOptimismForcedWithdrawal();
  const chain = isOptimismForcedWithdrawal ? to : from;
  const approveConfirmation = useBridgeState.useApproveConfirmation();

  const waitingForApproveSignature =
    useBridgeState.useWaitingForApproveSignature();

  const remainingDuration = useTimer(
    approveConfirmation?.timestamp,
    isOptimismForcedWithdrawal ? 1000 * 60 * 5 : undefined
  );

  if (!needsExplicitApprove || !chain) {
    return null;
  }

  const isWaitingForForceApprove =
    isOptimismForcedWithdrawal && !!approveConfirmation?.timestamp;

  return (
    <>
      <LineItem
        step={{
          label: isOptimismForcedWithdrawal
            ? `Force approve ${fromToken?.symbol}`
            : t("confirmationModal.approve", {
                symbol: fromToken?.symbol,
              }),
          chain,
          gasLimit:
            approved || isWaitingForForceApprove
              ? undefined
              : approveGasEstimate || undefined,
          ButtonComponent: () =>
            isWaitingForForceApprove ? (
              <div className="flex items-center gap-2">
                {!!remainingDuration && (
                  <span className="text-xs text-muted-foreground">
                    ~{remainingDuration} to go
                  </span>
                )}
                <IconSpinner className="h-6 w-6 p-0.5 text-foreground fill-foreground" />
              </div>
            ) : (
              <Button
                onClick={approve}
                disabled={waitingForApproveSignature}
                size="sm"
              >
                {t("buttons.approve")}
              </Button>
            ),
          confirmation: (() => {
            if (approved && approveConfirmation) return approveConfirmation;
            if (approved) return newMockConfirmedTx();
            if (isOptimismForcedWithdrawal) return undefined;
            return approveConfirmation || undefined;
          })(),
        }}
      />
    </>
  );
};
