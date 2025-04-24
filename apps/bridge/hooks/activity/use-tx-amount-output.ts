import { formatUnits } from "viem";

import { Token } from "@/types/token";
import { Transaction } from "@/types/transaction";
import { formatDecimals } from "@/utils/format-decimals";
import { isDeposit, isForcedWithdrawal, isWithdrawal } from "@/utils/guards";

import { useTxAmount } from "./use-tx-amount";
import { useTxToken } from "./use-tx-token";

export function useTxAmountOutput(
  tx: Transaction | null | undefined,
  token: Token | null | undefined
) {
  const fromToken = useTxToken(tx);
  const inputAmount = useTxAmount(tx, token);

  if (!tx || !token || !fromToken) {
    return null;
  }

  if (isDeposit(tx) || isWithdrawal(tx) || isForcedWithdrawal(tx)) {
    return null;
  }

  if (tx.receiveAmount) {
    const formatted = formatDecimals(
      parseFloat(
        formatUnits(BigInt(tx.receiveAmount), fromToken?.decimals ?? 18)
      )
    );

    return {
      formatted,
      raw: tx.receiveAmount,
      text: `${formatted} ${token?.symbol ?? "ETH"}`,
    };
  }

  return inputAmount;
}
