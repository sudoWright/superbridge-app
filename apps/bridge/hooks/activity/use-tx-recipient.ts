import { PublicKey } from "@solana/web3.js";
import { isAddress } from "viem";

import { ChainDto } from "@/codegen/model";
import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

import { useTxFromTo } from "./use-tx-from-to";

export const parseEncodedAddress = (
  address: string,
  chain: Pick<ChainDto, "solana">
) => {
  if (isAddress(address)) return address;
  if (chain.solana) {
    return new PublicKey(Buffer.from(address.slice(2), "hex")).toBase58();
  }
  return "0x" + address.slice(-40);
};

export const getTxRecipient = (
  tx: Transaction | null | undefined,
  toChain: Pick<ChainDto, "solana"> | null | undefined
) => {
  if (!tx || !toChain) return null;
  if (isForcedWithdrawal(tx)) return tx.deposit.metadata.to;
  return parseEncodedAddress(tx.to, toChain);
};

export const useTxRecipient = (
  tx: Transaction | null | undefined
): string | null => {
  const chains = useTxFromTo(tx);
  return getTxRecipient(tx, chains?.to);
};
