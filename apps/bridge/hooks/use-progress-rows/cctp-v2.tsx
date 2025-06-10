import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useBridgeControllerGetCctpV2MintTransaction } from "@/codegen/index";
import { Button } from "@/components/ui/button";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { useLocalTransactions } from "@/state/local-txs";
import {
  CctpV2FastBridge,
  CctpV2StandardBridge,
  Transaction,
} from "@/types/transaction";

import { isCctpV2Bridge, isConfirmedTx } from "../../utils/guards";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useTxFromTo } from "../activity/use-tx-from-to";
import { useMintCctpV2 } from "../cctp/use-cctp-v2-mint";
import { ActivityStep, TransactionStep, buildWaitStep } from "./common";

const useIsReadyToMint = (tx: Transaction | null) => {
  const shouldTryGetMintTransaction =
    !!tx &&
    isCctpV2Bridge(tx) &&
    !tx.receive &&
    isConfirmedTx(tx.send) &&
    tx.send.timestamp + tx.duration < Date.now();
  const finaliseTransaction = useBridgeControllerGetCctpV2MintTransaction();

  const query = useQuery({
    queryKey: ["cctp mint v2", tx?.id],
    enabled: shouldTryGetMintTransaction,
    queryFn: () =>
      finaliseTransaction.mutateAsync({ data: { id: tx?.id ?? "" } }),
    refetchInterval: (data) => {
      // If we already have data, stop refetching
      if (data) return false;
      return 5000; // Refetch every 5s if data is not present
    },
  });

  return !!query.data?.data;
};

const MintButton =
  (tx: CctpV2FastBridge | CctpV2StandardBridge, ready: boolean) => () => {
    const { t } = useTranslation();
    const mint = useMintCctpV2(tx);

    return (
      <Button
        onClick={mint.write}
        size={"sm"}
        disabled={mint.loading || !ready}
      >
        {t("buttons.mint")}
      </Button>
    );
  };

export const useCctpV2ProgressRows = (
  tx: Transaction | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const token = useTxMultichainToken(tx);
  const outputAmount = useTxAmountOutput(
    tx,
    !!tx && isCctpV2Bridge(tx) ? token?.[tx.fromChainId] : null
  );
  const chains = useTxFromTo(tx);

  const readyToMint = useIsReadyToMint(tx);

  if (!tx || !isCctpV2Bridge(tx) || !chains) {
    return null;
  }
  const pendingFinalise = pendingFinalises.find((f) => f.id === tx.id);

  const send: TransactionStep = {
    label: t("confirmationModal.startBridgeOn", {
      from: chains.from.name,
    }),
    confirmation: tx.send,
    chain: chains.from,
  };

  const receive: TransactionStep = {
    label: t("confirmationModal.getAmountOn", {
      to: chains?.to.name,
      formatted: outputAmount?.text,
    }),
    ButtonComponent: MintButton(tx, readyToMint),
    confirmation: tx.receive || pendingFinalise?.confirmation,
    chain: chains.to,
    gasLimit: BigInt(300_000),
  };

  return [
    send,
    buildWaitStep(
      "cctp-mint-wait",
      tx.send,
      tx.receive,
      tx.duration,
      readyToMint,
      false
    ),
    receive,
  ];
};
