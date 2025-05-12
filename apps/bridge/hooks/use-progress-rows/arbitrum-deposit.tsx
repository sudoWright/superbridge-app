import { useTranslation } from "react-i18next";
import { useChainId } from "wagmi";

import { DeploymentDto } from "@/codegen/model";
import { Button } from "@/components/ui/button";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { useChain } from "@/hooks/use-chain";
import { useLocalTransactions } from "@/state/local-txs";
import { ArbitrumDepositBridge, Transaction } from "@/types/transaction";

import { isArbitrumDeposit, isConfirmedTx } from "../../utils/guards";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useRedeemArbitrum } from "../arbitrum/use-arbitrum-redeem";
import { useSwitchChain } from "../use-switch-chain";
import { ActivityStep, buildWaitStep } from "./common";

const FinaliseButton =
  (tx: ArbitrumDepositBridge | null, deployment: DeploymentDto | null) =>
  () => {
    const { t } = useTranslation();
    const redeem = useRedeemArbitrum(tx);
    const switchChain = useSwitchChain();
    const chainId = useChainId();
    const l2 = useChain(deployment?.l2ChainId);

    return chainId === l2?.id ? (
      <Button className="rounded-full" onClick={redeem.write} size={"sm"}>
        {t("buttons.redeem")}
      </Button>
    ) : (
      <Button onClick={() => switchChain(l2!)} size={"sm"}>
        {t("buttons.switchChain")}
      </Button>
    );
  };

export const useArbitrumDepositProgressRows = (
  tx: Transaction | null,
  deployment: DeploymentDto | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const l1 = useChain(deployment?.l1ChainId);
  const l2 = useChain(deployment?.l2ChainId);
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const token = useTxMultichainToken(tx);
  const outputAmount = useTxAmountOutput(tx, token?.[l2?.id ?? 0]);

  if (!tx || !isArbitrumDeposit(tx) || !deployment || !l1 || !l2) {
    return null;
  }

  const pendingFinalise = pendingFinalises.find((f) => f.id === tx.id);

  const receiveLabel = t("confirmationModal.getAmountOn", {
    to: l2.name,
    formatted: outputAmount?.text,
  });

  const receive = tx.receive
    ? {
        label: receiveLabel,
        button: undefined,
        chain: l2,
        hash: tx.receive,
        pendingHash: undefined,
        token,
        amount: outputAmount,
      }
    : tx.send &&
        isConfirmedTx(tx.send) &&
        tx.send.timestamp < Date.now() - 1000 * 60 * 60
      ? {
          label: receiveLabel,
          buttonComponent: FinaliseButton(tx, deployment),
          chain: l2,
          hash: undefined,
          confirmation: pendingFinalise?.confirmation,
          token,
          amount: outputAmount,
        }
      : {
          label: receiveLabel,
          button: undefined,
          chain: l2,
          hash: undefined,
          pendingHash: undefined,
          token,
          amount: outputAmount,
        };

  return [
    {
      label: t("confirmationModal.startBridgeOn", {
        from: l1.name,
      }),
      confirmation: tx.send,
      chain: l1,
    },
    buildWaitStep(
      "arb-deposit-wait",
      tx.send,
      tx.receive,
      deployment.depositDuration
    ),
    receive,
  ];
};
