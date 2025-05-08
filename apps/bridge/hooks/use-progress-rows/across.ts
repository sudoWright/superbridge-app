import { useTranslation } from "react-i18next";

import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxAmountOutput } from "@/hooks/activity/use-tx-amount-output";
import { useTxFromTo } from "@/hooks/activity/use-tx-from-to";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { Transaction } from "@/types/transaction";

import { isAcrossBridge } from "../../utils/guards";
import { useIsExpiredAndReturnedBridge } from "../across/use-is-expired-and-returned";
import { ActivityStep, buildWaitStep } from "./common";

export const useAcrossProgressRows = (
  tx: Transaction | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const token = useTxMultichainToken(tx);
  const chains = useTxFromTo(tx);
  const inputAmount = useTxAmount(tx, token?.[chains?.from.id ?? 0]);
  const outputAmount = useTxAmountOutput(tx, token?.[chains?.to.id ?? 0]);
  const isExpiredAndReturned = useIsExpiredAndReturnedBridge(tx);

  if (!tx || !isAcrossBridge(tx) || !chains) {
    return null;
  }

  return [
    {
      label: t("confirmationModal.startBridgeOn", {
        from: chains?.from.name,
      }),
      confirmation: tx.send,
      chain: chains.from,
    },
    buildWaitStep(
      "across-wait",
      tx.send,
      tx.receive,
      2 * 1000 * 60,
      isExpiredAndReturned
    ),
    {
      label: isExpiredAndReturned
        ? `Returned ${outputAmount?.text}`
        : t("confirmationModal.getAmountOn", {
            to: chains?.to.name,
            formatted: outputAmount?.text,
          }),
      confirmation: tx.receive,
      chain: chains.to,
      isExpiredAndReturned,
    },
  ];
};
