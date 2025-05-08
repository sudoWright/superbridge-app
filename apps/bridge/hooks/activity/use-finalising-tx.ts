import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

export const useFinalisingTx = (tx: Transaction | undefined) => {
  if (!tx) return null;
  if (isForcedWithdrawal(tx)) return tx.withdrawal?.receive;
  return tx.receive;
};
