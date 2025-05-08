import { useMemo } from "react";

import { Transaction } from "@/types/transaction";
import { isForcedWithdrawal } from "@/utils/guards";

import { useDeployments } from "../deployments/use-deployments";
import { useChain } from "../use-chain";

export const useTxFromTo = (tx: Transaction | undefined | null) => {
  const deployments = useDeployments();

  let fromChainId = 0;
  let toChainId = 0;

  if (tx && isForcedWithdrawal(tx)) {
    const deployment = deployments.find(
      (d) => tx.deposit.deploymentId === d.id
    )!;
    fromChainId = deployment.l2ChainId;
    toChainId = deployment.l1ChainId;
  } else if (tx) {
    fromChainId = tx.fromChainId;
    toChainId = tx.toChainId;
  }

  const from = useChain(fromChainId);
  const to = useChain(toChainId);

  return useMemo(() => {
    if (!from || !to) {
      return null;
    }

    return { from, to };
  }, [tx, from, to]);
};
