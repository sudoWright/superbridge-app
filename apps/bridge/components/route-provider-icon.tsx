import Image from "next/image";

import {
  AcrossTransactionType,
  ArbitrumTransactionType,
  CctpTransactionType,
  EcoTransactionType,
  HyperlaneTransactionType,
  LzTransactionType,
  OptimismTransactionType,
  RelayTransactionType,
  RouteProvider,
  SignetTransactionType,
} from "@/codegen/model";
import { chainIcons } from "@/config/chain-icon-overrides";
import { depositRoutes, nativeRoutes } from "@/constants/routes";
import { useHyperlaneMailboxes } from "@/hooks/hyperlane/use-hyperlane-mailboxes";
import { useProviderName } from "@/hooks/providers/use-provider-name";
import { MultiChainToken } from "@/types/token";
import { isStargateToken } from "@/utils/tokens/is-stargate-token";

const icons = {
  [RouteProvider.Across]: "/img/networks/across.svg",
  [RouteProvider.Cctp]: "/img/networks/cctp.svg",
  [RouteProvider.CctpV2Fast]: "/img/networks/cctp.svg",
  [RouteProvider.CctpV2Standard]: "/img/networks/cctp.svg",
  [RouteProvider.ArbitrumDeposit]: "/img/networks/arbitrum-one.svg",
  [RouteProvider.ArbitrumWithdrawal]: "/img/networks/arbitrum-one.svg",
  [RouteProvider.OptimismDeposit]: "/img/networks/optimism.svg",
  [RouteProvider.OptimismWithdrawal]: "/img/networks/optimism.svg",
  [RouteProvider.OptimismForcedWithdrawal]: "/img/networks/optimism.svg",
  [RouteProvider.OptimismInterop]: "/img/networks/optimism.svg",
  [RouteProvider.Hyperlane]: "/img/networks/hyperlane.svg",
  [RouteProvider.Lz]: "/img/lz/icon.png",
  [RouteProvider.Stargate]: "/img/lz/stargate.png",
  [RouteProvider.Ccip]: "/img/lz/icon.png",
  [RouteProvider.Eco]: "/img/eco/icon.jpg",
  [RouteProvider.Relay]: "/img/providers/relay.svg",
  [RouteProvider.Signet]: "/img/providers/signet.svg",
};

export const routeProviderToTransactionType = {
  [RouteProvider.Across]: AcrossTransactionType["across-bridge"],
  [RouteProvider.Cctp]: CctpTransactionType["cctp-bridge"],
  [RouteProvider.CctpV2Fast]: CctpTransactionType["cctp-bridge-v2-fast"],
  [RouteProvider.CctpV2Standard]:
    CctpTransactionType["cctp-bridge-v2-standard"],
  [RouteProvider.ArbitrumDeposit]:
    ArbitrumTransactionType["arbitrum-deposit-eth"],
  [RouteProvider.ArbitrumWithdrawal]:
    ArbitrumTransactionType["arbitrum-withdrawal"],
  [RouteProvider.OptimismDeposit]: OptimismTransactionType.deposit,
  [RouteProvider.OptimismWithdrawal]: OptimismTransactionType.withdrawal,
  [RouteProvider.OptimismForcedWithdrawal]:
    OptimismTransactionType["forced-withdrawal"],
  [RouteProvider.OptimismInterop]: OptimismTransactionType["interop"],
  [RouteProvider.Hyperlane]: HyperlaneTransactionType["hyperlane-bridge"],
  [RouteProvider.Lz]: LzTransactionType["lz-bridge"],
  [RouteProvider.Stargate]: LzTransactionType["lz-bridge"],
  [RouteProvider.Ccip]: CctpTransactionType["cctp-bridge"],
  [RouteProvider.Eco]: EcoTransactionType["eco-bridge"],
  [RouteProvider.Relay]: RelayTransactionType["relay-bridge"],
  [RouteProvider.Signet]: SignetTransactionType["signet-deposit"],
};

export const RouteProviderName = ({
  provider,
  token,
  fromChainId,
  toChainId,
}: {
  provider: RouteProvider | null;
  token: MultiChainToken | null;
  fromChainId: number;
  toChainId: number;
  className?: string;
}) => {
  const name = useProviderName(
    provider,
    token?.[fromChainId] ?? null,
    token?.[toChainId] ?? null
  );

  return <span>{name}</span>;
};

export const RouteProviderIcon = ({
  provider,
  className,
  fromChainId,
  toChainId,
  token,
}: {
  provider: RouteProvider | null;
  className?: string;
  fromChainId: number;
  toChainId: number;
  token: MultiChainToken | null;
}) => {
  const hyperlaneMailboxes = useHyperlaneMailboxes();

  if (!provider || !token || !token[fromChainId] || !token[toChainId]) {
    return null;
  }

  let icon = icons[provider];
  if (nativeRoutes.includes(provider)) {
    // if deposit, we want to take chain icon of last step
    // if withdrawal, first step

    const chainId = depositRoutes.includes(provider) ? toChainId : fromChainId;

    let override = chainIcons[chainId];
    if (chainId === 360) {
      if (hyperlaneMailboxes.length) {
        override = "/img/networks/molten.svg";
      } else {
        override = "/img/shape/icon.svg";
      }
    }

    if (override) {
      icon = override;
    }
  }

  if (isStargateToken(token[fromChainId], token[toChainId], provider)) {
    icon = "/img/lz/stargate.png";
  }

  return (
    <Image
      alt={`${provider} icon`}
      src={icon}
      className={className}
      height={16}
      width={16}
    />
  );
};
