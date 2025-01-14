import { useLzDomains } from "./lz/use-lz-domains";

export const useHasSlippageSetting = () => {
  const lzDomains = useLzDomains();

  return lzDomains.length > 0;
};
