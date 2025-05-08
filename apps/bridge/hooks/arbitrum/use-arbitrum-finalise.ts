import { useAccount, useConfig, useWalletClient } from "wagmi";

import { useBridgeControllerGetArbitrumFinaliseTransactionV2 } from "@/codegen";
import { toast } from "@/components/ui/use-toast";
import { useLocalTransactions } from "@/state/local-txs";
import { ArbitrumWithdrawalBridge } from "@/types/transaction";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
} from "@/utils/guards";

import { useTxFromTo } from "../activity/use-tx-from-to";
import { useDeploymentById } from "../deployments/use-deployment-by-id";
import { watchTransaction } from "../use-activity-effects";
import { useSendTransactionDto } from "../use-send-transaction-dto";

export function useFinaliseArbitrum(tx: ArbitrumWithdrawalBridge | null) {
  const account = useAccount();
  const wallet = useWalletClient();
  const addFinalising = useLocalTransactions.useAddFinalising();
  const updateFinalising = useLocalTransactions.useUpdateFinalising();
  const removeFinalising = useLocalTransactions.useRemoveFinalising();
  const finaliseTransaction =
    useBridgeControllerGetArbitrumFinaliseTransactionV2();
  const deployment = useDeploymentById(tx?.deploymentId);
  const chains = useTxFromTo(tx);
  const wagmiConfig = useConfig();
  const { loading, onSubmit } = useSendTransactionDto(chains?.to, async () => {
    if (!tx) throw new Error();
    return await finaliseTransaction
      .mutateAsync({
        data: { id: tx.id },
      })
      .then((x) => x.data);
  });

  const onFinalise = async () => {
    if (!account.address || !wallet.data || !deployment || !chains || !tx) {
      return;
    }

    const confirmation = await onSubmit();
    if (!confirmation) return;

    addFinalising({ id: tx.id, chainId: chains.to.id, confirmation });

    watchTransaction(
      wagmiConfig,
      undefined,
      chains.to,
      confirmation,
      (oldC, newC) => {
        if (isFailedCall(newC) || isConfirmedFailedTx(newC)) {
          toast({
            title: "Transaction failed",
            description: "Please check transaction status in your wallet",
          });
          removeFinalising(tx.id);
        } else if (!isConfirmedSuccessTx(newC)) {
          updateFinalising(tx.id, newC);
        }
      }
    );
  };

  return {
    onFinalise,
    loading,
  };
}
