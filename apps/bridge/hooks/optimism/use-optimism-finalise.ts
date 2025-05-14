import { useConfig } from "wagmi";

import { useBridgeControllerGetFinaliseTransaction } from "@/codegen";
import { toast } from "@/components/ui/use-toast";
import { useTrackEvent } from "@/hooks/use-track-event";
import { useLocalTransactions } from "@/state/local-txs";
import { OptimismWithdrawalBridge } from "@/types/transaction";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
} from "@/utils/guards";
import { getInitiatingHash } from "@/utils/initiating-tx-hash";

import { useTxFromTo } from "../activity/use-tx-from-to";
import { useDeploymentById } from "../deployments/use-deployment-by-id";
import { watchTransaction } from "../use-activity-effects";
import { useModal } from "../use-modal";
import { useSendTransactionDto } from "../use-send-transaction-dto";
import { usePaused } from "./use-paused";

export function useFinaliseOptimism(
  w: OptimismWithdrawalBridge | undefined | null
) {
  const chains = useTxFromTo(w);
  const addFinalising = useLocalTransactions.useAddFinalising();
  const removeFinalising = useLocalTransactions.useRemoveFinalising();
  const updateFinalising = useLocalTransactions.useUpdateFinalising();
  const getFinaliseTransaction = useBridgeControllerGetFinaliseTransaction();
  const trackEvent = useTrackEvent();
  const wagmiConfig = useConfig();
  const deployment = useDeploymentById(w?.deploymentId);

  const paused = usePaused(deployment);
  const blockProveFinalisePausedModal = useModal("BlockProveFinalisePaused");

  const { loading, onSubmit } = useSendTransactionDto(chains?.to, async () => {
    if (!w) throw new Error("");
    return getFinaliseTransaction
      .mutateAsync({
        data: { id: w.id },
      })
      .then((x) => x.data);
  });

  const onFinalise = async () => {
    if (!w || !chains) return;

    if (paused) {
      blockProveFinalisePausedModal.open(deployment?.id);
      return;
    }

    const initiatingTransaction = getInitiatingHash(w);
    if (!initiatingTransaction) return;

    const confirmation = await onSubmit();
    if (!confirmation) return;

    // if (hash) {
    //   trackEvent({
    //     event: "finalize-withdrawal",
    //     network: chains?.l1.name ?? "",
    //     originNetwork: chains?.l2.name ?? "",
    //     withdrawalTransactionHash: initiatingTransaction,
    //   });
    // }

    addFinalising({ id: w.id, chainId: chains.to.id, confirmation });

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
          removeFinalising(w.id);
        } else if (!isConfirmedSuccessTx(newC)) {
          updateFinalising(w.id, newC);
        }
      }
    );
  };

  return {
    onFinalise,
    loading,
  };
}
