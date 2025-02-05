import { useEffect, useMemo, useState } from "react";
import { FeeValuesType, parseUnits } from "viem";
import { berachainTestnetbArtio, scroll } from "viem/chains";
import { useEstimateFeesPerGas as useWagmiEstimateFeesPerGas } from "wagmi";

import { ChainDto } from "@/codegen/model";

export const useEstimateFeesPerGas = (
  chain: ChainDto | null | undefined,
  enabled = true
) => {
  const [type, setType] = useState<FeeValuesType>("eip1559");

  const fees = useWagmiEstimateFeesPerGas({
    chainId: chain?.id || undefined,
    type,
    query: {
      enabled: enabled && !chain?.solana,
      refetchInterval: 120_000,
    },
  });

  useEffect(() => {
    if (fees.failureReason?.message.includes("does not support")) {
      setType("legacy");
    }
  }, [fees.failureReason]);

  return useMemo(() => {
    if (!fees.data) return fees;

    const copy = { ...fees.data };

    if (copy.maxFeePerGas) {
      if (chain?.id === scroll.id) {
        copy.maxFeePerGas *= BigInt(10);
      } else if (chain?.id === berachainTestnetbArtio.id) {
        copy.maxFeePerGas =
          copy.maxFeePerGas < parseUnits("0.2", 9)
            ? parseUnits("0.2", 9)
            : copy.maxFeePerGas;
        copy.maxPriorityFeePerGas =
          copy.maxPriorityFeePerGas < parseUnits("0.2", 9)
            ? parseUnits("0.2", 9)
            : copy.maxPriorityFeePerGas;
      }
    }

    return {
      ...fees,
      data: copy,
    };
  }, [fees.data, fees.error, fees.isFetching, fees.isLoading, chain]);
};
