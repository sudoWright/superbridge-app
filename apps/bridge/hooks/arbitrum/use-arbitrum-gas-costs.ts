import { useEstimateFeesPerGas } from "wagmi";

import { scaleToNativeTokenDecimals } from "@/utils/native-token-scaling";

import { useFromChain, useToChain } from "../use-chain";

export const useArbitrumDepositGasPrice = (chainId: number | undefined) => {
  const feeData = useEstimateFeesPerGas({
    chainId,
    query: {
      refetchInterval: 120_000,
    },
  });

  return feeData.data?.gasPrice || feeData.data?.maxFeePerGas || BigInt(0);
};

export const useArbitrumGasCostsInWei = () => {
  const from = useFromChain();
  const to = useToChain();

  const l1FeeData = useArbitrumDepositGasPrice(from?.id);
  const l2FeeData = useArbitrumDepositGasPrice(to?.id);

  const l1GasLimit = BigInt(100_000);
  const l2GasLimit = BigInt(300_000);
  const l1GasCost = l1FeeData + l1FeeData / BigInt(20);

  const l2GasCost = l2FeeData * BigInt(3);
  const maxSubmissionCost = l1GasCost * l1GasLimit;

  return {
    l1GasLimit,
    l2GasLimit,
    l1GasCost,
    l2GasCost,

    maxSubmissionCost,
    extraAmount: scaleToNativeTokenDecimals({
      amount: l2GasCost * l2GasLimit + maxSubmissionCost,
      decimals: to?.nativeCurrency.decimals ?? 18,
    }),
  };
};
