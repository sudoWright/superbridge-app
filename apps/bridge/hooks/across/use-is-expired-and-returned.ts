import { Transaction } from "@/types/transaction";
import { isAcrossBridge, isEcoBridge } from "@/utils/guards";

export const useIsExpiredAndReturnedBridge = (tx: Transaction | null) => {
  if (!tx) return false;
  if (isAcrossBridge(tx))
    return !tx.fill && tx.deposit.timestamp < Date.now() - 1000 * 60 * 90;
  if (isEcoBridge(tx))
    return !tx.receive && tx.send.timestamp < Date.now() - 1000 * 60 * 60;
  return false;
};
