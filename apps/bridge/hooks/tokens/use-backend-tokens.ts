import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useMemo } from "react";

import {
  bridgeControllerGetCustomHyperlaneWarpRouteTokens,
  bridgeControllerGetDeploymentTokens,
  bridgeControllerGetPaidDeploymentTokens,
} from "@/codegen/index";
import { SUPERBRIDGE_ID } from "@/constants/ids";
import { useInjectedStore } from "@/state/injected";
import { MultiChainToken } from "@/types/token";

import { useIsSuperbridge } from "../apps/use-is-superbridge";

const S3_ENABLED_TOKENS = [SUPERBRIDGE_ID];

export function useBackendTokens() {
  const router = useRouter();
  const id = useInjectedStore((s) => s.id);
  const tokensId = useInjectedStore((s) => s.tokensId);
  const isSuperbridge = useIsSuperbridge();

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

      if (S3_ENABLED_TOKENS.includes(id)) {
        const result = await fetch(
          `https://do54wfnq839h4.cloudfront.net/${tokensId}`
        )
          .then((x) => x.json())
          .catch(() => null);

        if (result) {
          return result;
        }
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
