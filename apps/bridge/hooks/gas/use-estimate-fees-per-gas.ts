import { useQuery } from "@tanstack/react-query";
import { worldchain } from "viem/chains";

import { bridgeControllerGetGasPrice } from "@/codegen/index";
import { ChainDto } from "@/codegen/model";
import { useHyperlaneState } from "@/state/hyperlane";

import { useHost } from "../use-metadata";

export const useEstimateFeesPerGas = (chain: ChainDto | null | undefined) => {
  const hyperlaneCustomRoutesId = useHyperlaneState.useCustomRoutesId();
  const host = useHost();

  const gasPrice = useQuery({
    queryKey: ["gas price", host, chain?.id, hyperlaneCustomRoutesId],
    queryFn: async () => {
      if (!chain) return null;

      const result = await bridgeControllerGetGasPrice(
        host,
        chain.id.toString(),
        {
          hyperlaneWarpRoutes: hyperlaneCustomRoutesId,
        }
      );

      if (!result.data.data) return null;

      if ("gasPrice" in result.data.data) {
        return {
          gasPrice: BigInt(result.data.data.gasPrice),
        };
      }

      if ("maxFeePerGas" in result.data.data) {
        return {
          // https://github.com/MetaMask/metamask-mobile/issues/15384
          type:
            chain.id === 3409 || chain.id === worldchain.id ? "0x0" : undefined,
          maxFeePerGas: BigInt(result.data.data.maxFeePerGas),
          maxPriorityFeePerGas: BigInt(result.data.data.maxPriorityFeePerGas),
        };
      }

      return null;
    },
    refetchInterval: 120_000,
  });

  return gasPrice;
};
