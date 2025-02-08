import { useIsSoonchain } from "../apps/use-is-soonchain";

export const useBridgeDisabled = () => {
  const isSoonchain = useIsSoonchain();

  return isSoonchain;
};
