import { Connection, PublicKey } from "@solana/web3.js";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Address } from "viem";
import { useBalance } from "wagmi";

import { useChain } from "../use-chain";
import { useEvmAddress } from "../wallets/use-evm-address";
import { useSvmAddress } from "../wallets/use-svm-address";

export const useEvmGasBalance = (
  chainId: number | undefined,
  address: string | undefined | null
) => {
  const chain = useChain(chainId);

  const balance = useBalance({
    chainId: chainId,
    address: (address || undefined) as Address | undefined,
    query: {
      enabled: !chain?.solana,
    },
  });

  return useMemo(
    () => ({
      isLoading: balance.isLoading,
      data: balance.data?.value,
      refetch: balance.refetch,
    }),
    [chainId, address, balance.data?.value, balance.isLoading]
  );
};

export const useSvmGasBalance = (
  chainId: number | undefined,
  address: string | undefined | null
) => {
  const chain = useChain(chainId);
  const connection = useMemo(() => {
    const endpoint = chain?.rpcUrls.default.http[0] ?? "";
    if (!endpoint) return null;
    return new Connection(endpoint, {
      commitment: "confirmed",
    });
  }, [chain]);

  return useQuery({
    queryKey: ["svm gas balance", chain?.id, address],
    queryFn: async () => {
      if (!address || !connection) return BigInt(0);
      const result = await connection.getBalance(new PublicKey(address));
      return BigInt(result);
    },
    enabled: !!address && !!chain?.solana,
  });
};

export const useGasBalance = (chainId: number | undefined) => {
  const chain = useChain(chainId);
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();

  const svmBalance = useSvmGasBalance(chainId, svmAddress);
  const evmBalance = useEvmGasBalance(chainId, evmAddress);

  return chain?.solana ? svmBalance : evmBalance;
};

export const useGasBalanceWithAddress = (
  chainId: number | undefined,
  address: string | undefined | null
) => {
  const chain = useChain(chainId);

  const svmBalance = useSvmGasBalance(chainId, address);
  const evmBalance = useEvmGasBalance(chainId, address);

  return chain?.solana ? svmBalance : evmBalance;
};
