import { useRouter } from "next/router";

import { useIsPowerloomV1 } from "../apps/use-is-powerloom";
import { useIsSoonchain } from "../apps/use-is-soonchain";
import { useFromChain, useToChain } from "../use-chain";

export const useBridgeDisabled = () => {
  const router = useRouter();
  const isSoonchain = useIsSoonchain();
  const isPowerloomV1 = useIsPowerloomV1();
  const to = useToChain();
  const from = useFromChain();

  if (isPowerloomV1) {
    if (router.query.enableBridging) return false;
    return true;
  }

  /* xterio */
  if (to?.id === 112358 || from?.id === 112358) return false;

  return isSoonchain;
};
