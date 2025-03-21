import { useRouter } from "next/router";

import { useIsPowerloomV1 } from "../apps/use-is-powerloom";
import { useIsSoonchain } from "../apps/use-is-soonchain";

export const useBridgeDisabled = () => {
  const router = useRouter();
  const isSoonchain = useIsSoonchain();
  const isPowerloomV1 = useIsPowerloomV1();

  if (isPowerloomV1) {
    if (router.query.enableBridging) return false;
    return true;
  }

  return isSoonchain;
};
