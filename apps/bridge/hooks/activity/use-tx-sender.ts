import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

import { useTxFromTo } from "./use-tx-from-to";
import { parseEncodedAddress } from "./use-tx-recipient";

export const useTxSender = (tx: Transaction | null | undefined) => {
  const chains = useTxFromTo(tx);

  if (!tx || !chains) return null;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.from;
  return parseEncodedAddress(tx.from, chains?.from);
};
