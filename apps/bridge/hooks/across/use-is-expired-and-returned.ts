import { Transaction } from "@/types/transaction";
import { isAcrossBridge, isConfirmedTx, isEcoBridge } from "@/utils/guards";

export const useIsExpiredAndReturnedBridge = (tx: Transaction | null) => {
  if (!tx) return false;
  if (isAcrossBridge(tx) && isConfirmedTx(tx.send) && !tx.receive)
    return tx.send.timestamp < Date.now() - 1000 * 60 * 90;
  if (isEcoBridge(tx) && !!tx.refund) return true;
  return false;
};
