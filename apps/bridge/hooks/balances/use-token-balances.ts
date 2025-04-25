import {
  TOKEN_2022_PROGRAM_ID,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import { useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useQuery } from "@tanstack/react-query";
import { Address, erc20Abi, formatUnits } from "viem";
import { useAccount, useReadContracts } from "wagmi";

import { useBridgeControllerGetTokenPrices } from "@/codegen";
import { scaleToNativeTokenDecimals } from "@/utils/native-token-scaling";
import { isEth } from "@/utils/tokens/is-eth";

import { useActiveTokens } from "../tokens/use-active-tokens";
import { useChain, useFromChain } from "../use-chain";
import { useSvmAddress } from "../wallets/use-svm-address";
import { useGasBalance } from "./use-gas-balance";

export function useTokenBalances() {
  const from = useFromChain();
  const account = useAccount();
  const chain = useChain(from?.id);
  const gasBalance = useGasBalance(from?.id);
  const prices = useBridgeControllerGetTokenPrices();
  const tokens = useActiveTokens();

  const svmAddress = useSvmAddress();
  const { connection } = useConnection();

  const splBalances = useQuery({
    queryKey: [
      "spl balances",
      svmAddress,
      from?.id,
      tokens.data?.map((t) => t[from?.id ?? 0]?.address),
    ],
    queryFn: async () => {
      if (!from?.solana || !svmAddress) return [];

      return await Promise.all(
        (tokens.data ?? []).map(async (x) => {
          const fromToken = x[from.id];
          if (!fromToken) return null;

          const {
            value: { amount },
          } = await connection
            .getTokenAccountBalance(
              getAssociatedTokenAddressSync(
                new PublicKey(fromToken.address),
                new PublicKey(svmAddress),
                false,
                fromToken.isSpl2022 ? TOKEN_2022_PROGRAM_ID : undefined
              )
            )
            .catch(() => ({ value: { amount: 0 } }));

          return BigInt(amount);
        })
      );
    },
    enabled: from?.solana && !!svmAddress,
  });

  const reads = useReadContracts({
    allowFailure: true,
    contracts: tokens.data?.map((t) => ({
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [account.address ?? "0x"],
      chainId: from?.id,
      address: t[from?.id ?? 0]?.address as Address,
    })),
    query: {
      enabled: !!account.address && !from?.solana,
    },
  });

  const data = tokens.data
    ?.map((token, index) => {
      let balance = BigInt(0);

      if (from?.id && token[from?.id] && isEth(token[from?.id])) {
        if (from.solana) {
          balance = gasBalance.data ?? BigInt(0);
        } else {
          balance = scaleToNativeTokenDecimals({
            amount: gasBalance.data ?? BigInt(0),
            decimals: chain?.nativeCurrency.decimals ?? 18,
          });
        }
      } else if (reads.data?.[index].result) {
        balance = BigInt(reads.data[index].result!);
      } else if (splBalances.data?.[index]) {
        balance = BigInt(splBalances.data[index]!);
      }

      const id =
        from?.id && token[from?.id]?.coinGeckoId
          ? `coingecko:${token[from?.id]?.coinGeckoId}`
          : token[1]?.coinGeckoId
            ? `coingecko:${token[1].coinGeckoId}`
            : `ethereum:${token[1]?.address}`;
      // @ts-expect-error
      const price: number = prices.data?.data?.[id]?.price ?? 0;
      const usdValue =
        parseFloat(
          formatUnits(balance, Object.values(token)[0]?.decimals ?? 18)
        ) * price;

      return {
        token,
        balance,
        usdValue,
      };
    })
    .sort((a, b) => {
      if (b.usdValue && a.usdValue) {
        return b.usdValue - a.usdValue;
      }

      return (
        parseFloat(b.balance.toString()) - parseFloat(a.balance.toString())
      );
    });

  return {
    isLoading: reads.isFetching,
    isError: reads.isError,
    data,
    refetch: () => {
      reads.refetch();
      gasBalance.refetch();
    },
  };
}
