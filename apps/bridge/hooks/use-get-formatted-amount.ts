import { formatUnits } from "viem";

import { formatDecimals } from "@/utils/format-decimals";

import { useFormatFiat } from "./use-fiat-amount";
import { PartialToken, useTokenPrice } from "./use-prices";

export const useGetFormattedAmount = (
  token: (PartialToken & { symbol: string }) | null | undefined
) => {
  const usdPrice = useTokenPrice(token);
  const formatFiat = useFormatFiat();

  return (raw: string) => {
    const amount = parseFloat(
      formatUnits(BigInt(raw ?? "0"), token?.decimals ?? 18)
    );

    const fiat = usdPrice ? amount * usdPrice : null;
    const fiatFormatted = fiat ? formatFiat(fiat) : null;
    const tokenFormatted = `${formatDecimals(amount)} ${token?.symbol}`;

    return {
      fiat: fiat ? { formatted: fiatFormatted, amount: fiat } : null,
      token: { formatted: tokenFormatted, amount, raw },
    };
  };
};
