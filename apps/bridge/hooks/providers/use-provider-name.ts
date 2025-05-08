import { BridgeableTokenDto, RouteProvider } from "@/codegen/model";
import { isStargateToken } from "@/utils/tokens/is-stargate-token";

export const providerNames = {
  [RouteProvider.Across]: "Across",
  [RouteProvider.Cctp]: "CCTP",
  [RouteProvider.ArbitrumDeposit]: "Native Bridge",
  [RouteProvider.ArbitrumWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismDeposit]: "Native Bridge",
  [RouteProvider.OptimismWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismForcedWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismInterop]: "Native Bridge",
  [RouteProvider.Hyperlane]: "Hyperlane",
  [RouteProvider.Lz]: "LayerZero",
  [RouteProvider.Ccip]: "CCIP",
  [RouteProvider.Eco]: "Eco",
  [RouteProvider.Relay]: "Relay",
  [RouteProvider.Signet]: "Signet",
};

export const useProviderName = (
  provider: RouteProvider | null,
  from: BridgeableTokenDto | null,
  to: BridgeableTokenDto | null
) => {
  if (!provider) return "";

  if (from && to && isStargateToken(from, to, provider)) {
    return "Stargate";
  }

  return providerNames[provider];
};
