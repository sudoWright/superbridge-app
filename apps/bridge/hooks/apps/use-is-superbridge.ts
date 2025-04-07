import {
  isSuperbridge,
  isSuperbridgeMainnet,
  isSuperbridgeTestnet,
} from "@/utils/is-superbridge";

import { useId } from "../use-metadata";

export const useIsSuperbridge = () => {
  return isSuperbridge(useId());
};

export const useIsSuperbridgeMainnet = () => {
  return isSuperbridgeMainnet(useId());
};

export const useIsSuperbridgeTestnet = () => {
  return isSuperbridgeTestnet(useId());
};
