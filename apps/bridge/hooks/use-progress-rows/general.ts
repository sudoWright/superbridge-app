import { useTranslation } from "react-i18next";

import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { Transaction } from "@/types/transaction";

import {
  isDeposit,
  isForcedWithdrawal,
  isWithdrawal,
} from "../../utils/guards";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useTxDuration } from "../activity/use-tx-duration";
import { useTxFromTo } from "../activity/use-tx-from-to";
import { ActivityStep, buildWaitStep } from "./common";

export const useGeneralProgressRows = (
  tx: Transaction | null
): ActivityStep[] | null => {
  const { t } = useTranslation();

  const chains = useTxFromTo(tx);
  const token = useTxMultichainToken(tx);
  const outputAmount = useTxAmountOutput(tx, token?.[chains?.to?.id ?? 0]);
  const duration = useTxDuration(tx);

  if (
    !tx ||
    isDeposit(tx) ||
    isWithdrawal(tx) ||
    isForcedWithdrawal(tx) ||
    !chains
  ) {
    return null;
  }

  return [
    {
      label: t("confirmationModal.startBridgeOn", {
        from: chains.from.name,
      }),
      confirmation: tx.send,
      chain: chains.from,
    },
    buildWaitStep("wait", tx.send, tx.receive, duration || tx.duration),
    {
      label: t("confirmationModal.getAmountOn", {
        to: chains.to.name,
        formatted: outputAmount?.text,
      }),
      confirmation: tx.receive,
      chain: chains.to,
    },
  ];
};
