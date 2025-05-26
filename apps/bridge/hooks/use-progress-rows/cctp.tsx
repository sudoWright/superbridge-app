import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useBridgeControllerGetCctpMintTransactionV2 } from "@/codegen/index";
import { Button } from "@/components/ui/button";
import { useTxCctpDomains } from "@/hooks/activity/use-tx-cctp-domains";
import { useTxMultichainToken } from "@/hooks/activity/use-tx-token";
import { useLocalTransactions } from "@/state/local-txs";
import { CctpBridge, Transaction } from "@/types/transaction";

import { isCctpBridge, isConfirmedTx } from "../../utils/guards";
import { useTxAmountOutput } from "../activity/use-tx-amount-output";
import { useTxFromTo } from "../activity/use-tx-from-to";
import { useMintCctp } from "../cctp/use-cctp-mint";
import { ActivityStep, TransactionStep, buildWaitStep } from "./common";

const useIsReadyToMint = (tx: Transaction | null) => {
  const domains = useTxCctpDomains(tx);
  const shouldTryGetMintTransaction =
    !!tx &&
    isCctpBridge(tx) &&
    !tx.receive &&
    !!domains?.from &&
    isConfirmedTx(tx.send) &&
    tx.send.timestamp + domains.from.duration < Date.now();
  const finaliseTransaction = useBridgeControllerGetCctpMintTransactionV2();

  const query = useQuery({
    queryKey: ["cctp mint", tx?.id],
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

const MintButton = (tx: CctpBridge, ready: boolean) => () => {
  const { t } = useTranslation();
  const mint = useMintCctp(tx);

  return (
    <Button onClick={mint.write} size={"sm"} disabled={mint.loading || !ready}>
      {t("buttons.mint")}
    </Button>
  );
};

export const useCctpProgressRows = (
  tx: Transaction | null
): ActivityStep[] | null => {
  const { t } = useTranslation();
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const domains = useTxCctpDomains(tx);
  const token = useTxMultichainToken(tx);
  const outputAmount = useTxAmountOutput(
    tx,
    token?.[domains?.from.chainId ?? 0]
  );
  const chains = useTxFromTo(tx);

  const readyToMint = useIsReadyToMint(tx);

  if (!tx || !isCctpBridge(tx) || !domains || !chains) {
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
      domains.from.duration,
      readyToMint,
      false
    ),
    receive,
  ];
};
