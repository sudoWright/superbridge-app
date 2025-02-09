import { ChainDto } from "@/codegen/model";
import { scaleToNativeTokenDecimals } from "@/utils/native-token-scaling";

import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useFromChain, useToChain } from "../use-chain";

export const useArbitrumDepositGasPrice = (chain: ChainDto | null) => {
  const feeData = useEstimateFeesPerGas(chain);
  return feeData.data?.gasPrice || feeData.data?.maxFeePerGas || BigInt(0);
};

export const useArbitrumGasCostsInWei = () => {
  const from = useFromChain();
  const to = useToChain();

  const l1FeeData = useArbitrumDepositGasPrice(from);
  const l2FeeData = useArbitrumDepositGasPrice(to);

  const l1GasLimit = BigInt(400_000);
  const l2GasLimit = BigInt(300_000);
  const l1GasCost = l1FeeData + l1FeeData / BigInt(20);

  const l2GasCost = l2FeeData * BigInt(5);
  const maxSubmissionCost = l1GasCost * l1GasLimit * BigInt(2);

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
