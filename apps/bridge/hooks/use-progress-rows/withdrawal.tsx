import { useTranslation } from "react-i18next";

import { DeploymentDto } from "@/codegen/model";
import { Button } from "@/components/ui/button";
import { FINALIZE_GAS, PROVE_GAS } from "@/constants/gas-limits";
import { MessageStatus } from "@/constants/optimism-message-status";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { useChain } from "@/hooks/use-chain";
import { useLocalTransactions } from "@/state/local-txs";
import { OptimismWithdrawalBridge } from "@/types/transaction";
import { isOptimism } from "@/utils/deployments/is-mainnet";

import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useFinaliseOptimism } from "../optimism/use-optimism-finalise";
import { useProveOptimism } from "../optimism/use-optimism-prove";
import {
  ActivityStep,
  TransactionStep,
  WaitStep,
  buildWaitStep,
} from "./common";

const ProveButton =
  (withdrawal: OptimismWithdrawalBridge | null, ready: boolean) => () => {
    const { t } = useTranslation();
    const prove = useProveOptimism(withdrawal);

    return (
      <Button
        onClick={prove.onProve}
        size={"sm"}
        disabled={prove.loading || !ready}
      >
        {t("buttons.prove")}
      </Button>
    );
  };

const FinaliseButton =
  (withdrawal: OptimismWithdrawalBridge | null, ready: boolean) => () => {
    const { t } = useTranslation();
    const finalise = useFinaliseOptimism(withdrawal);

    return (
      <Button
        onClick={finalise.onFinalise}
        size={"sm"}
        disabled={finalise.loading || !ready}
      >
        {t("buttons.get")}
      </Button>
    );
  };

export const useOptimismWithdrawalProgressRows = (
  withdrawal: OptimismWithdrawalBridge | null,
  deployment: DeploymentDto | null
): ActivityStep[] | null => {
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const pendingProves = useLocalTransactions.usePendingProves();
  const { t } = useTranslation();
  const l1 = useChain(deployment?.l1ChainId);
  const l2 = useChain(deployment?.l2ChainId);
  const token = useTxMultichainToken(withdrawal);
  const outputAmount = useTxAmountOutput(withdrawal, token?.[l1?.id ?? 0]);

  if (!deployment || !isOptimism(deployment) || !l1 || !l2) {
    return null;
  }

  const pendingFinalise = pendingFinalises.find((f) => f.id === withdrawal?.id);
  const pendingProve = pendingProves.find((f) => f.id === withdrawal?.id);

  const withdrawStep: TransactionStep = {
    label: t("confirmationModal.startBridgeOn", {
      from: l2.name,
    }),
    confirmation: withdrawal?.send,
    chain: l2,
  };

  const readyToProve = withdrawal?.status === MessageStatus.READY_TO_PROVE;
  const readyToFinalize = withdrawal?.status === MessageStatus.READY_FOR_RELAY;

  const proveStep: TransactionStep = {
    label: t("confirmationModal.proveOn", {
      to: l1.name,
    }),
    confirmation: withdrawal?.prove || pendingProve?.confirmation,
    chain: l1,
    ButtonComponent: ProveButton(withdrawal, readyToProve),
    gasLimit: withdrawal?.prove ? undefined : PROVE_GAS,
  };

  const finaliseStep: TransactionStep = {
    label: t("confirmationModal.getAmountOn", {
      to: l1.name,
      formatted: outputAmount?.text,
    }),
    confirmation: withdrawal?.receive || pendingFinalise?.confirmation,
    chain: l1,
    ButtonComponent: FinaliseButton(withdrawal, readyToFinalize),
    gasLimit: withdrawal?.receive ? undefined : FINALIZE_GAS,
  };

  let finaliseWaitStep: WaitStep = buildWaitStep(
    "op-finalise-wait",
    withdrawal?.prove,
    withdrawal?.receive,
    deployment.finalizeDuration,
    readyToFinalize,
    false
  );

  let expectedReadyToFinalizeTimestamp =
    // @ts-expect-error
    withdrawal?.expectedReadyToFinalizeTimestamp;
  if (
    typeof expectedReadyToFinalizeTimestamp === "number" &&
    expectedReadyToFinalizeTimestamp > Date.now()
  ) {
    finaliseWaitStep = {
      startedAt: Date.now(),
      duration: expectedReadyToFinalizeTimestamp - Date.now(),
      label: "op-finalise-wait",
      checkingLabel: undefined,
    };
  }

  return [
    withdrawStep,
    buildWaitStep(
      "op-prove-wait",
      withdrawal?.send,
      withdrawal?.prove,
      deployment.proveDuration,
      readyToProve,
      false,
      deployment?.contractAddresses.disputeGameFactory
        ? "Waiting for dispute game..."
        : "Waiting for state root..."
    ),
    proveStep,
    finaliseWaitStep,
    finaliseStep,
  ];
};
