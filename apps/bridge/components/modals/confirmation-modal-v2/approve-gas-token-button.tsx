import { useTranslation } from "react-i18next";

import { LineItem } from "@/components/transaction-line-item";
import { Button } from "@/components/ui/button";
import { useApproveGasToken } from "@/hooks/approvals/use-approve-gas-token";
import { useApproveGasTokenGasEstimate } from "@/hooks/approvals/use-approve-gas-token-gas-estimate";
import { useNeedsExplicitGasTokenApprove } from "@/hooks/approvals/use-needs-explicit-gas-token-approve";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useFromChain } from "@/hooks/use-chain";
import { useBridgeState } from "@/state/bridge";
import { newMockConfirmedTx } from "@/types/transaction";

import { useApprovedGasToken } from "./hooks/use-approved-gas-token";
import { useNeedsGasTokenApprove } from "./hooks/use-needs-gas-token-approve";

export const ApproveGasTokenButton = () => {
  const { t } = useTranslation();
  const approveGasTokenGasEstimate = useApproveGasTokenGasEstimate();
  const fromToken = useSelectedToken();
  const from = useFromChain();
  const approveGasToken = useApproveGasToken();
  const approved = useApprovedGasToken();
  const needsApprove = useNeedsGasTokenApprove();
  const needsExplicitApprove = useNeedsExplicitGasTokenApprove();

  const waitingForSignature =
    useBridgeState.useWaitingForApproveGasTokenSignature();
  const confirmation = useBridgeState.useApproveGasTokenConfirmation();

  if (!needsApprove || !from || !needsExplicitApprove) {
    return null;
  }

  return (
    <LineItem
      step={{
        label: t("confirmationModal.approveGasToken", {
          symbol: fromToken?.symbol,
        }),
        chain: from,
        gasLimit: approved
          ? undefined
          : approveGasTokenGasEstimate || undefined,
        ButtonComponent: () => (
          <Button
            onClick={approveGasToken}
            disabled={waitingForSignature}
            size="sm"
          >
            {t("buttons.approve")}
          </Button>
        ),
        confirmation: (() => {
          if (approved && confirmation) return confirmation;
          if (approved) return newMockConfirmedTx();
          return confirmation || undefined;
        })(),
      }}
    />
  );
};
