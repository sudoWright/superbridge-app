import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

export const useTxTimestamp = (tx: Transaction) => {
  const confirmation = isForcedWithdrawal(tx) ? tx.deposit.send : tx.send;
  return confirmation.timestamp;
};
