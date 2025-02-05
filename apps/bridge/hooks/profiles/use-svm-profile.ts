import { useQuery } from "@tanstack/react-query";

import { isValidSolanaPublicKey } from "@/utils/is-valid-address";

export const useSvmProfile = (
  input: string | undefined | null,
  enabled: boolean
) => {
  const profile = useQuery({
    queryKey: ["svm profile", input],
    queryFn: async () => {
      if (!input || !isValidSolanaPublicKey(input)) return null;

      return {
        name: null,
        address: input,
        avatar: null,
      };
    },
    enabled,
  });
  return profile;
};
