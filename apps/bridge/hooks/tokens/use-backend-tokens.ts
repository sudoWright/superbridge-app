import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useMemo } from "react";

import {
  bridgeControllerGetCustomHyperlaneWarpRouteTokens,
  bridgeControllerGetDeploymentTokens,
  bridgeControllerGetPaidDeploymentTokens,
} from "@/codegen/index";
import { useInjectedStore } from "@/state/injected";
import { MultiChainToken } from "@/types/token";

export function useBackendTokens() {
  const router = useRouter();
  const id = useInjectedStore((s) => s.id);
  const tokensId = useInjectedStore((s) => s.tokensId);

  const response = useQuery({
    queryKey: ["tokens"],
    queryFn: async () => {
      if (!tokensId) {
        const { data } = await bridgeControllerGetDeploymentTokens(id);
        return data;
      }

      if (typeof router.query.hyperlaneWarpRoutes === "string") {
        const { data } =
          await bridgeControllerGetCustomHyperlaneWarpRouteTokens(
            tokensId,
            router.query.hyperlaneWarpRoutes
          );
        return data;
      }

      const { data } = await bridgeControllerGetPaidDeploymentTokens(tokensId);
      return data;
    },
  });

  return useMemo(
    () => ({
      isFetching: response.isFetching,
      data: response.data as MultiChainToken[] | undefined,
    }),
    [response.data, response.isFetching]
  );
}
