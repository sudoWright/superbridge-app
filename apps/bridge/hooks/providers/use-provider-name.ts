import { BridgeableTokenDto, RouteProvider } from "@/codegen/model";
import { isStargateToken } from "@/utils/tokens/is-stargate-token";

const names = {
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
};

export const useProviderName = (
  provider: RouteProvider | null,
  token: BridgeableTokenDto | null
) => {
  if (!provider) return "";

  if (token && isStargateToken(token, provider)) {
    return "Stargate";
  }

  return names[provider];
};
