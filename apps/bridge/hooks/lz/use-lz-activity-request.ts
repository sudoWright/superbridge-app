import { useMemo } from "react";
import { isPresent } from "ts-is-present";

import { BridgeableTokenDto, GetLzActivityDto } from "@/codegen/model";

import { useAllTokens } from "../tokens";
import { useLzDomains } from "./use-lz-domains";

export const useLzActivityRequest = (): GetLzActivityDto => {
  const domains = useLzDomains();
  const tokens = useAllTokens();

  return useMemo(
    () => ({
      domainIds: domains.map((m) => m.id),
      adapters: tokens.data
        .flatMap((x) =>
          Object.values(x).map(
            (y: BridgeableTokenDto) => y.lz?.adapter || y.lzV2?.adapter
          )
        )
        .filter(isPresent),
    }),
    [tokens, domains]
  );
};
