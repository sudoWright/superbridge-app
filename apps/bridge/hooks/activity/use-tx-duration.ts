import { Transaction } from "@/types/transaction";
import {
  isArbitrumForcedWithdrawal,
  isArbitrumWithdrawal,
  isDeposit,
  isOptimismForcedWithdrawal,
  isOptimismWithdrawal,
} from "@/utils/guards";

import { useTxDeployment } from "./use-tx-deployment";

export const useTxDuration = (
  tx: Transaction | undefined | null
): number | undefined => {
  const deployment = useTxDeployment(tx);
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

  return tx.duration;
};
