import { formatUnits } from "viem";

import { Token } from "@/types/token";
import { Transaction } from "@/types/transaction";
import { formatDecimals } from "@/utils/format-decimals";
import { isForcedWithdrawal } from "@/utils/guards";

export function useTxAmount(
  tx: Transaction | null | undefined,
  token: Token | null | undefined
) {
  let amount: string;
  let decimals: number;
  let symbol: string | undefined;

  if (!tx || !token) {
    return null;
  }

  amount =
    isForcedWithdrawal(tx) && tx.withdrawal
      ? tx.withdrawal.amount
      : isForcedWithdrawal(tx)
        ? tx.deposit.amount
        : tx.amount;
  decimals = token?.decimals ?? 18;
  symbol = token?.symbol ?? "ETH";

  const formatted = formatDecimals(
    parseFloat(formatUnits(BigInt(amount), decimals))
  );

  return {
    formatted,
    raw: amount,
    text: `${formatted} ${symbol}`,
  };
}
