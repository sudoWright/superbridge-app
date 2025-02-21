import { useTranslation } from "react-i18next";

import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { Transaction } from "@/types/transaction";

import { isEcoBridge } from "../../utils/guards";
import { useIsExpiredAndReturnedBridge } from "../across/use-is-expired-and-returned";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useTxFromTo } from "../activity/use-tx-from-to";
import { ActivityStep, buildWaitStep } from "./common";

export const useEcoProgressRows = (
  tx: Transaction | null
): ActivityStep[] | null => {
  const { t } = useTranslation();

  const chains = useTxFromTo(tx);
  const token = useTxMultichainToken(tx);
  const inputAmount = useTxAmount(tx, token?.[chains?.from?.id ?? 0]);
  const outputAmount = useTxAmountOutput(tx, token?.[chains?.to?.id ?? 0]);
  const isExpiredAndReturned = useIsExpiredAndReturnedBridge(tx);

  if (!tx || !isEcoBridge(tx) || !chains) {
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
      tx.receive?.timestamp || tx.refund?.timestamp,
      tx.duration,
      isExpiredAndReturned
    ),
    {
      label: isExpiredAndReturned
        ? `Returned ${outputAmount?.text}`
        : t("confirmationModal.getAmountOn", {
            to: chains?.to.name,
            formatted: outputAmount?.text,
          }),
      hash: tx.receive?.transactionHash || tx.refund?.transactionHash,
      pendingHash: undefined,
      chain: isExpiredAndReturned ? chains.from : chains.to,
      button: undefined,
      token,
      amount: outputAmount,
      isExpiredAndReturned,
    },
  ];
};
