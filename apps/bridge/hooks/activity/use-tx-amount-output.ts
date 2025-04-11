import { formatUnits } from "viem";

import { Token } from "@/types/token";
import { Transaction } from "@/types/transaction";
import { formatDecimals } from "@/utils/format-decimals";
import {
  isAcrossBridge,
  isEcoBridge,
  isHyperlaneBridge,
  isLzBridge,
  isRelayBridge,
} from "@/utils/guards";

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

  if (isAcrossBridge(tx)) {
    const formatted = formatDecimals(
      parseFloat(
        formatUnits(
          BigInt(tx.metadata.data.outputAmount),
          token?.decimals ?? 18
        )
      )
    );

    return {
      formatted,
      raw: tx.metadata.data.outputAmount,
      text: `${formatted} ${token?.symbol ?? "ETH"}`,
    };
  }

  if (isLzBridge(tx) || isEcoBridge(tx) || isRelayBridge(tx)) {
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

  if (isHyperlaneBridge(tx)) {
    const formatted = formatDecimals(
      parseFloat(formatUnits(BigInt(tx.amount), fromToken?.decimals ?? 18))
    );

    return {
      formatted,
      raw: tx.amount,
      text: `${formatted} ${token?.symbol ?? "ETH"}`,
    };
  }

  return inputAmount;
}
