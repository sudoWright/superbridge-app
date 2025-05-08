import { useStatusCheck } from "@/hooks/use-status-check";
import { useTransactions } from "@/hooks/use-transactions";

import { useLocalTransactions } from "./activity/use-local-transactions";

export const useInProgressTxCount = () => {
  const pendingTransactions = useLocalTransactions();
  const { inProgressCount } = useTransactions();
  const statusCheck = useStatusCheck();

  return statusCheck ? 0 : inProgressCount + pendingTransactions.length;
};
