import { useLocalTransactions } from "@/state/local-txs";

import { useTransactions } from "../use-transactions";
import { getInitiatingTx } from "./use-initiating-tx";

export const useLatestSubmittedTx = () => {
  const { transactions } = useTransactions();
  const pendingTransactions = useLocalTransactions.useTransactions();

  const all = [...pendingTransactions, ...transactions].sort((a, b) => {
    const aTimestamp = getInitiatingTx(a)?.timestamp ?? 0;
    const bTimestamp = getInitiatingTx(b)?.timestamp ?? 0;

    return bTimestamp - aTimestamp;
  });

  return all[0] ?? null;
};
