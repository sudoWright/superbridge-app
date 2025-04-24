import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

export const useTxTimestamp = (tx: Transaction): number | undefined => {
  if (isForcedWithdrawal(tx)) return tx.deposit.deposit.timestamp;
  return tx.send.timestamp;
};
