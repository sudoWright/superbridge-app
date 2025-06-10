import { BridgeableTokenDto, RouteProvider } from "@/codegen/model";

export const providerNames = {
  [RouteProvider.Across]: "Across",
  [RouteProvider.Cctp]: "CCTP",
  [RouteProvider.CctpV2Fast]: `CCTP (Fast)`,
  [RouteProvider.CctpV2Standard]: "CCTP",
  [RouteProvider.ArbitrumDeposit]: "Native Bridge",
  [RouteProvider.ArbitrumWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismDeposit]: "Native Bridge",
  [RouteProvider.OptimismWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismForcedWithdrawal]: "Native Bridge",
  [RouteProvider.OptimismInterop]: "Native Bridge",
  [RouteProvider.Hyperlane]: "Hyperlane",
  [RouteProvider.Lz]: "LayerZero",
  [RouteProvider.Stargate]: "Stargate",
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

  return providerNames[provider];
};
