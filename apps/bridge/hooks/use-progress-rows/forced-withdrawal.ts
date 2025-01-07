import { useTranslation } from "react-i18next";

import { DeploymentDto } from "@/codegen/model";
import { Transaction } from "@/types/transaction";

import { isOptimismForcedWithdrawal } from "../../utils/guards";
import { useChain } from "../use-chain";
import { ActivityStep, isTransactionStep } from "./common";
import { useOptimismDepositProgressRows } from "./deposit";
import { useOptimismWithdrawalProgressRows } from "./withdrawal";

export const useOptimismForcedWithdrawalProgressRows = (
  fw: Transaction | null,
  deployment: DeploymentDto | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const l1 = useChain(deployment?.l1ChainId);
  const l2 = useChain(deployment?.l2ChainId);
  let depositRows =
    useOptimismDepositProgressRows(
      fw && isOptimismForcedWithdrawal(fw) ? fw.deposit : null,
      deployment
    ) || [];
  let withdrawalRows =
    useOptimismWithdrawalProgressRows(
      fw && isOptimismForcedWithdrawal(fw) ? (fw.withdrawal ?? null) : null,
      deployment
    ) || [];

  if (!fw || !deployment || !isOptimismForcedWithdrawal(fw)) {
    return null;
  }

  const zero = depositRows[0];
  if (isTransactionStep(zero)) {
    zero.label = t("confirmationModal.forceStartBridgeOn", {
      from: l1?.name,
    });
  }

  return [
    zero,
    depositRows[1],
    {
      ...withdrawalRows[0],
      label: `Bridge initiated on ${l2?.name}`,

      gasLimit: undefined,
    },
    ...withdrawalRows.slice(1),
  ];
};
