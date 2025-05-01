import { Transaction } from "@/types/transaction";
import {
  isArbitrumForcedWithdrawal,
  isArbitrumWithdrawal,
  isDeposit,
  isLzBridge,
  isOptimismForcedWithdrawal,
  isOptimismWithdrawal,
} from "@/utils/guards";
import { lzDurationOverride } from "@/utils/lz-duration-override";

import { useTxDeployment } from "./use-tx-deployment";
import { useTxFromTo } from "./use-tx-from-to";
import { useTxToken } from "./use-tx-token";

export const useTxDuration = (
  tx: Transaction | undefined | null
): number | undefined => {
  const deployment = useTxDeployment(tx);
  const token = useTxToken(tx);
  const chains = useTxFromTo(tx);

  if (!tx) return undefined;
  if (isDeposit(tx)) return deployment?.depositDuration;
  if (isOptimismWithdrawal(tx))
    return (
      (deployment?.proveDuration ?? 0) + (deployment?.finalizeDuration ?? 0)
    );
  if (isOptimismForcedWithdrawal(tx))
    return (
      (deployment?.depositDuration ?? 0) +
      (deployment?.proveDuration ?? 0) +
      (deployment?.finalizeDuration ?? 0)
    );

  if (isArbitrumWithdrawal(tx)) return deployment?.finalizeDuration;
  if (isArbitrumForcedWithdrawal(tx)) return 0;
  if (isLzBridge(tx)) {
    return lzDurationOverride(chains?.from, chains?.to, token);
  }

  return tx.duration;
};
