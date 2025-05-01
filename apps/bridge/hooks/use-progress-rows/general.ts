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
  const inputAmount = useTxAmount(tx, token?.[chains?.from?.id ?? 0]);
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
      hash: tx.send.timestamp ? tx.send.transactionHash : undefined,
      pendingHash: tx.send.timestamp ? undefined : tx.send.transactionHash,
      chain: chains.from,
      button: undefined,
      token,
      amount: inputAmount,
    },
    buildWaitStep(
      tx.send.timestamp,
      tx.receive?.timestamp,
      duration || tx.duration
    ),
    {
      label: t("confirmationModal.getAmountOn", {
        to: chains.to.name,
        formatted: outputAmount?.text,
      }),
      hash: tx.receive?.transactionHash,
      pendingHash: undefined,
      chain: chains.to,
      button: undefined,
      token,
      amount: outputAmount,
    },
  ];
};
