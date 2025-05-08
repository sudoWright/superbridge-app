import { useMemo } from "react";
import {
  arbitrum,
  arbitrumSepolia,
  avalanche,
  avalancheFuji,
  base,
  baseSepolia,
  bsc,
  celo,
  fraxtal,
  holesky,
  ink,
  inkSepolia,
  lisk,
  liskSepolia,
  mainnet,
  mode,
  modeTestnet,
  optimism,
  optimismSepolia,
  polygon,
  redstone,
  sepolia,
  snax,
  soneium,
  soneiumMinato,
  superseed,
  superseedSepolia,
  swellchain,
  unichain,
  unichainSepolia,
  worldchain,
  worldchainSepolia,
  zora,
  zoraSepolia,
} from "viem/chains";

import { ChainDto } from "@/codegen/model";

const order: number[] = [
  mainnet.id,
  sepolia.id,
  holesky.id,
  base.id,
  baseSepolia.id,
  30168,
  40168,
  bsc.id,
  arbitrum.id,
  arbitrumSepolia.id,
  polygon.id,
  optimism.id,
  optimismSepolia.id,
  soneium.id,
  soneiumMinato.id,
  avalanche.id,
  avalancheFuji.id,
  unichain.id,
  unichainSepolia.id,
  worldchain.id,
  worldchainSepolia.id,
  ink.id,
  inkSepolia.id,
  celo.id,
  swellchain.id,
  superseed.id,
  superseedSepolia.id,
  mode.id,
  modeTestnet.id,
  zora.id,
  zoraSepolia.id,
  snax.id,
  lisk.id,
  liskSepolia.id,
  fraxtal.id,
  redstone.id,
];

export const useSortedChains = (chains: ChainDto[]) => {
  return useMemo(() => {
    return chains.sort((a, b) => {
      let aPriority = order.indexOf(a.id);
      let bPriority = order.indexOf(b.id);

      if (aPriority === -1) {
        aPriority = 100;
      }
      if (bPriority === -1) {
        bPriority = 100;
      }

      return aPriority < bPriority ? -1 : 1;
    });
  }, [chains]);
};
