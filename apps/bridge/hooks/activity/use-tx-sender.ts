import { PublicKey } from "@solana/web3.js";
import { isAddress } from "viem";

import { Transaction } from "@/types/transaction";
import {
  isCcipBridge,
  isCctpBridge,
  isForcedWithdrawal,
  isHyperlaneBridge,
  isLzBridge,
  isOpInteropBridge,
} from "@/utils/guards";

import { useTxFromTo } from "./use-tx-from-to";

export const useTxSender = (tx: Transaction | null | undefined) => {
  const chains = useTxFromTo(tx);

  if (!tx) return null;

  if (isLzBridge(tx)) {
    if (chains?.from.solana) {
      return new PublicKey(Buffer.from(tx.from.slice(2), "hex")).toBase58();
    }
    return "0x" + tx.from.slice(-40);
  }

  if (isHyperlaneBridge(tx)) {
    if (chains?.from.solana) {
      return new PublicKey(Buffer.from(tx.from.slice(2), "hex")).toBase58();
    }

    return isAddress(tx.from) ? tx.from : "0x" + tx.from.slice(-40);
  }

  if (isCcipBridge(tx) || isOpInteropBridge(tx)) return tx.from;
  if (isCctpBridge(tx)) return tx.sender;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.from;
  return tx.metadata.from;
};
