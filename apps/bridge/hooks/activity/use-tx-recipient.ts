import { PublicKey } from "@solana/web3.js";
import { isAddress } from "viem";

import { ChainDto } from "@/codegen/model";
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

export const parseEncodedAddress = (address: string, chain: ChainDto) => {
  if (isAddress(address)) return address;
  if (chain.solana) {
    return new PublicKey(Buffer.from(address.slice(2), "hex")).toBase58();
  }
  return "0x" + address.slice(-40);
};

export const getTxRecipient = (
  tx: Transaction | null | undefined,
  toChain: ChainDto | null | undefined
) => {
  if (!tx || !toChain) return null;

  if (isLzBridge(tx) || isHyperlaneBridge(tx)) {
    return parseEncodedAddress(tx.to, toChain);
  }

  if (
    isCcipBridge(tx) ||
    isOpInteropBridge(tx) ||
    isEcoBridge(tx) ||
    isRelayBridge(tx) ||
    isSignetDeposit(tx)
  )
    return tx.to;
  if (isCctpBridge(tx)) return tx.recipient;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.to;
  return tx.metadata.to;
};

export const useTxRecipient = (
  tx: Transaction | null | undefined
): string | null => {
  const chains = useTxFromTo(tx);
  return getTxRecipient(tx, chains?.to);
};
