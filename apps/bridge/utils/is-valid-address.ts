import { PublicKey } from "@solana/web3.js";
import { isAddress } from "viem";

import { ChainDto } from "@/codegen/model";

export const isValidSolanaPublicKey = (key: string) => {
  try {
    const publicKey = new PublicKey(key);
    return publicKey.toBytes().length === 32;
  } catch {
    return false;
  }
};

export const isValidAddress = (
  destinationChain: ChainDto | null,
  address: string | null | undefined
) => {
  if (!destinationChain || !address) return false;

  if (destinationChain.solana) {
    return isValidSolanaPublicKey(address);
  }

  if (!destinationChain.solana) {
    return isAddress(address);
  }

  return false;
};
