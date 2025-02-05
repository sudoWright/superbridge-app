import { useMemo } from "react";

import { ChainDto } from "@/codegen/model";

import { useEvmProfile } from "./use-evm-profile";
import { useSvmProfile } from "./use-svm-profile";

export const useAddressProfile = (
  chain: ChainDto | null,
  address: string | null | undefined
) => {
  const evmProfile = useEvmProfile(address, !!chain && !chain?.solana);
  const svmProfile = useSvmProfile(address, !!chain?.solana);

  return useMemo(() => {
    return {
      isFetching: evmProfile.isFetching || svmProfile.isFetching,
      data: evmProfile.data || svmProfile.data,
    };
  }, [
    evmProfile.isFetching,
    evmProfile.data,
    svmProfile.isFetching,
    svmProfile.data,
  ]);
};
