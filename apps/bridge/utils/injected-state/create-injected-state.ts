import { BridgeConfigDto } from "@/codegen/model";
import { InjectedState } from "@/state/injected";

import { parseApp } from "./parse-app";
import { parseInjectedChainIds } from "./parse-injected-chain-ids";
import { parseSuperbridgeTestnets } from "./parse-superbridge-testnets";

export const createInjectedState = (props: {
  dto: BridgeConfigDto;
  host: string;
  url: string;
}): InjectedState => {
  const { dto, host } = props;

  const app = parseApp(props);
  const { fromChainId, toChainId, widget } = parseInjectedChainIds(props);
  const superbridgeTestnets = parseSuperbridgeTestnets(
    { fromChainId, toChainId },
    props
  );

  return {
    id: dto.id,
    acrossDomains: dto?.acrossDomains ?? [],
    cctpDomains: dto?.cctpDomains ?? [],
    ccipDomains: dto?.ccipDomains ?? [],
    deployments: dto?.deployments ?? [],
    hyperlaneMailboxes: dto?.hyperlaneMailboxes ?? [],
    opInteropDomains: dto?.opInteropDomains ?? [],
    ecoDomains: dto?.ecoDomains ?? [],
    lzDomains: dto?.lzDomains ?? [],
    relayDomains: dto?.relayDomains ?? [],
    signetHosts: dto?.signetHosts ?? [],
    signetChildren: dto?.signetChildren ?? [],
    superbridgeConfig:
      dto?.highlightedTokens && dto?.banner
        ? { banner: dto?.banner, highlightedTokens: dto?.highlightedTokens }
        : null,
    superbridgeTestnets,
    fromChainId: dto.initialFromChainId,
    toChainId: dto.initialToChainId,
    app,
    chains: dto?.chains ?? [],
    host,
    widget,
    isPaid: dto.isPaid,
    deletedAt: dto.deletedAt,
    defaultRoute: dto.defaultRoute,
    supportsOnRamp: dto.supportsOnRamp,
    tos: dto.tos,
    tokensId: dto.tokensId,
  };
};
