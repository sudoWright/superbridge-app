import { BridgeableTokenDto } from "@/codegen/model";
import { isAddressEqual } from "@/utils/is-address-equal";

import { useChains } from "../use-chains";
import { useTokenBalances } from "./use-token-balances";

export function useTokenBalance(token: BridgeableTokenDto | null) {
  const tokenBalances = useTokenBalances();
  const chains = useChains();

  if (!token) {
    return {
      isLoading: false,
      data: 0n,
    };
  }

  if (tokenBalances.isLoading) {
    return {
      isLoading: true,
      data: 0n,
    };
  }

  return {
    isLoading: false,
    data:
      tokenBalances.data?.find((x) => {
        const chain = chains.find((c) => c.id === token.chainId);
        if (!chain) return 0n;

        return (
          x.token[token.chainId]?.address &&
          isAddressEqual(
            chain,
            x.token[token.chainId]!.address,
            chain,
            token.address
          )
        );
      })?.balance ?? 0n,
  };
}
