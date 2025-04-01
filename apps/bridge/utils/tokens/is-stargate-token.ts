import { BridgeableTokenDto, RouteProvider } from "@/codegen/model";

const symbols = [
  "USDT",
  "m.USDT",
  "USDt",
  "aUSD₮",
  "USDC",
  "USDC.e",
  "ETH",
  "mETH",
  "WETH",
  "wETH",
];

export const isStargateToken = (
  from: BridgeableTokenDto,
  to: BridgeableTokenDto,
  provider: RouteProvider
) => {
  return (
    provider === RouteProvider.Lz &&
    symbols.includes(from.symbol) &&
    symbols.includes(to.symbol)
  );
};
