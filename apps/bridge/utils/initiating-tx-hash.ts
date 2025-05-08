import { Transaction } from "@/types/transaction";
import {
  isConfirmedTx,
  isForcedWithdrawal,
  isSubmittedTx,
} from "@/utils/guards";

export function getInitiatingHash(tx: Transaction) {
  const confirmation = isForcedWithdrawal(tx) ? tx.deposit.send : tx.send;

  if (isSubmittedTx(confirmation) || isConfirmedTx(confirmation)) {
    return confirmation.transactionHash;
  }

  return null;
}
