import { useChains } from "../use-chains";

export const useHasSvmChain = () => {
  const chains = useChains();

  return !!chains.find((x) => x.solana);
};

export const useHasEvmChain = () => {
  const chains = useChains();

  return !!chains.find((x) => !x.solana);
};

export const useIsMultiVm = () => {
  const svm = useHasSvmChain();
  const evm = useHasEvmChain();

  return svm && evm;
};
