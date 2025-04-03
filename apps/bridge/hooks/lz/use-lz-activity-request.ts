import { useMemo } from "react";
import { isPresent } from "ts-is-present";

import { BridgeableTokenDto, GetLzActivityDto } from "@/codegen/model";
import { useInjectedStore } from "@/state/injected";

import { useIsSuperbridge } from "../apps/use-is-superbridge";
import { useAllTokens } from "../tokens";
import { useLzDomains } from "./use-lz-domains";

export const useLzActivityRequest = (): GetLzActivityDto => {
  const domains = useLzDomains();
  const tokens = useAllTokens();
  const isSuperbridge = useIsSuperbridge();
  const testnets = useInjectedStore((store) => store.superbridgeTestnets);

  return useMemo(() => {
    if (isSuperbridge && testnets) return { domainIds: [], adapters: [] };
    return {
      domainIds: domains.map((m) => m.id),
      adapters: tokens.data
        .flatMap((x) =>
          Object.values(x).map(
            (y: BridgeableTokenDto) => y.lz?.adapter || y.lzV2?.adapter
          )
        )
        .filter(isPresent),
    };
  }, [isSuperbridge, testnets, tokens, domains, testnets]);
};
