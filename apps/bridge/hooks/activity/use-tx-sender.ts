import { ChainDto } from "@/codegen/model";
import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

import { useTxFromTo } from "./use-tx-from-to";
import { parseEncodedAddress } from "./use-tx-recipient";

export const getTxSender = (
  tx: Transaction | null | undefined,
  fromChain: Pick<ChainDto, "solana"> | null | undefined
) => {
  if (!tx || !fromChain) return null;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.from;
  return parseEncodedAddress(tx.from, fromChain);
};

export const useTxSender = (tx: Transaction | null | undefined) => {
  const chains = useTxFromTo(tx);
  return getTxSender(tx, chains?.from);
};
