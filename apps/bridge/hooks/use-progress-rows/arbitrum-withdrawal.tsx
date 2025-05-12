import { useTranslation } from "react-i18next";

import { DeploymentDto } from "@/codegen/model";
import { Button } from "@/components/ui/button";
import { ArbitrumMessageStatus } from "@/constants/arbitrum-message-status";
import { FINALIZE_GAS } from "@/constants/gas-limits";
import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { useChain } from "@/hooks/use-chain";
import { useLocalTransactions } from "@/state/local-txs";
import { ArbitrumWithdrawalBridge, Transaction } from "@/types/transaction";

import { isArbitrumWithdrawal } from "../../utils/guards";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useFinaliseArbitrum } from "../arbitrum/use-arbitrum-finalise";
import { ActivityStep, TransactionStep, buildWaitStep } from "./common";

const FinaliseButton =
  (withdrawal: ArbitrumWithdrawalBridge | null, ready: boolean) => () => {
    const { t } = useTranslation();
    const finalise = useFinaliseArbitrum(withdrawal);

    return (
      <Button
        onClick={finalise.onFinalise}
        size={"sm"}
        disabled={finalise.loading || !ready}
      >
        {t("buttons.get")}
      </Button>
    );
  };

export const useArbitrumWithdrawalProgressRows = (
  w: Transaction | null,
  deployment: DeploymentDto | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const l1 = useChain(deployment?.l1ChainId);
  const l2 = useChain(deployment?.l2ChainId);
  const token = useTxMultichainToken(w);
  const outputAmount = useTxAmountOutput(w, token?.[l1?.id ?? 0]);

  if (!w || !isArbitrumWithdrawal(w) || !deployment || !l1 || !l2) {
    return null;
  }

  const pendingFinalise = pendingFinalises.find((f) => f.id === w.id);

  const send: TransactionStep = {
    label: t("confirmationModal.startBridgeOn", {
      from: l2.name,
    }),
    confirmation: w.send,
    chain: l2,
  };

  const readyToFinalize = w.status === ArbitrumMessageStatus.CONFIRMED;

  const receive: TransactionStep = {
    label: t("confirmationModal.getAmountOn", {
      to: l1.name,
      formatted: outputAmount?.text,
    }),
    confirmation: w.receive || pendingFinalise?.confirmation,
    chain: l1,
    ButtonComponent: FinaliseButton(w, readyToFinalize),
    gasLimit: w?.receive ? undefined : FINALIZE_GAS,
  };

  return [
    send,
    buildWaitStep(
      "arb-withdrawal-wait",
      w.send,
      w.receive,
      deployment.finalizeDuration,
      readyToFinalize
    ),
    receive,
  ];
};
