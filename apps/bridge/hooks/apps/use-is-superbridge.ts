import { isSuperbridge, isSuperbridgeTestnet } from "@/utils/is-superbridge";

import { useId } from "../use-metadata";

export const useIsSuperbridge = () => {
  return isSuperbridge(useId());
};

export const useIsSuperbridgeTestnet = () => {
  return isSuperbridgeTestnet(useId());
};

export const useIsUltra = () => {
  return useId() === "d3a506b4-213b-4f53-9f06-b7f775765c8c";
};
