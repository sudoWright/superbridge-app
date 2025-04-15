import { Transaction } from "@/types/transaction";
import {
  isCcipBridge,
  isCctpBridge,
  isEcoBridge,
  isForcedWithdrawal,
  isHyperlaneBridge,
  isLzBridge,
  isOpInteropBridge,
  isRelayBridge,
  isSignetDeposit,
} from "@/utils/guards";

import { useTxFromTo } from "./use-tx-from-to";
import { parseEncodedAddress } from "./use-tx-recipient";

export const useTxSender = (tx: Transaction | null | undefined) => {
  const chains = useTxFromTo(tx);

  if (!tx || !chains) return null;

  if (isLzBridge(tx) || isHyperlaneBridge(tx)) {
    return parseEncodedAddress(tx.from, chains?.from);
  }

  if (
    isCcipBridge(tx) ||
    isOpInteropBridge(tx) ||
    isEcoBridge(tx) ||
    isRelayBridge(tx) ||
    isSignetDeposit(tx)
  )
    return tx.from;
  if (isCctpBridge(tx)) return tx.sender;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.from;
  return tx.metadata.from;
};
