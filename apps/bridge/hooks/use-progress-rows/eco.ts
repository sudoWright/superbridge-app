import { useTranslation } from "react-i18next";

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
      confirmation: tx.send,
      chain: chains.from,
    },
    buildWaitStep(
      "eco-wait",
      tx.send,
      tx.receive || tx.refund,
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
      confirmation: tx.receive || tx.refund,
      chain: isExpiredAndReturned ? chains.from : chains.to,
      isExpiredAndReturned,
    },
  ];
};
