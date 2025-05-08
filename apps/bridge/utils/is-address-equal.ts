import { isAddress, isAddressEqual as viemIsAddressEqual } from "viem";

import { ChainDto } from "@/codegen/model";

export const isAddressEqual = (
  aChain: Pick<ChainDto, "solana"> | null,
  aAddress: string | undefined | null,
  bChain: Pick<ChainDto, "solana"> | null,
  bAddress: string | undefined | null
) => {
  if (!aChain || !bChain || !aAddress || !bAddress) return false;

  if (aChain.solana || bChain.solana) {
    return aAddress === bAddress;
  }

  return (
    isAddress(aAddress) &&
    isAddress(bAddress) &&
    viemIsAddressEqual(aAddress, bAddress)
  );
};
