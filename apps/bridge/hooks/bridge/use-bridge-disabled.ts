import { useRouter } from "next/router";

import { useIsPepe } from "../apps/use-is-pepe";
import { useIsPowerloomV1 } from "../apps/use-is-powerloom";
import { useIsSoonchain } from "../apps/use-is-soonchain";
import { useFromChain, useToChain } from "../use-chain";
import { useIsOptimismDeposit } from "../use-withdrawing";

export const useBridgeDisabled = () => {
  const router = useRouter();
  const isSoonchain = useIsSoonchain();
  const isPowerloomV1 = useIsPowerloomV1();
  const to = useToChain();
  const from = useFromChain();
  const isPepe = useIsPepe();
  const depositing = useIsOptimismDeposit();

  if (isPowerloomV1) {
    if (router.query.enableBridging) return false;
    return true;
  }

  /* xterio */
  if (to?.id === 112358 || from?.id === 112358) return true;
  if (to?.id === 2702128 || from?.id === 2702128) return true;

  if (isPepe) return depositing;

  return isSoonchain;
};
