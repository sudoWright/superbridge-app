import { Transaction } from "@/types/transaction";
import { isDeposit, isForcedWithdrawal, isWithdrawal } from "@/utils/guards";

import { useDeploymentById } from "../deployments/use-deployment-by-id";

export const useTxDeployment = (tx: Transaction | undefined | null) => {
  return useDeploymentById(
    !tx
      ? ""
      : isForcedWithdrawal(tx)
        ? tx.deposit.deploymentId
        : isDeposit(tx) || isWithdrawal(tx)
          ? tx.deploymentId
          : ""
  );
};
