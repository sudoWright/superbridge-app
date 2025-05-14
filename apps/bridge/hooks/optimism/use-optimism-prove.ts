import { useConfig } from "wagmi";

import { useBridgeControllerGetProveTransaction } from "@/codegen";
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
import { useFaultProofsWithdrawingBlocked } from "../fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useFaultProofsUpgradeWithdrawingBlocked2 } from "../fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { watchTransaction } from "../use-activity-effects";
import { useModal } from "../use-modal";
import { useSendTransactionDto } from "../use-send-transaction-dto";
import { usePaused } from "./use-paused";

export function useProveOptimism(
  w: OptimismWithdrawalBridge | undefined | null
) {
  const deployment = useDeploymentById(w?.deploymentId);

  const chains = useTxFromTo(w);
  const addProving = useLocalTransactions.useAddProving();
  const removeProving = useLocalTransactions.useRemoveProving();
  const updateProving = useLocalTransactions.useUpdateProving();
  const blockProvingModal = useModal("BlockProving");
  const blockProvingModal2 = useModal("BlockProving2");
  const blockProveFinalisePausedModal = useModal("BlockProveFinalisePaused");
  const paused = usePaused(deployment);
  const getProveTransaction = useBridgeControllerGetProveTransaction();
  const faultProofsWithdrawingBlocked =
    useFaultProofsWithdrawingBlocked(deployment);
  const faultProofsWithdrawingBlocked2 =
    useFaultProofsUpgradeWithdrawingBlocked2(deployment);
  const { loading, onSubmit } = useSendTransactionDto(chains?.to, async () => {
    if (!w) throw new Error();
    return getProveTransaction
      .mutateAsync({
        data: { id: w.id },
      })
      .then((x) => x.data);
  });
  const wagmiConfig = useConfig();

  const trackEvent = useTrackEvent();

  const onProve = async () => {
    if (!w || !chains?.to || !chains.from) {
      return;
    }

    const l1 = chains.to;
    const l2 = chains.from;

    if (paused) {
      blockProveFinalisePausedModal.open(deployment?.id);
      return;
    }

    if (faultProofsWithdrawingBlocked) {
      blockProvingModal.open(deployment?.id);
      return;
    }

    if (faultProofsWithdrawingBlocked2) {
      blockProvingModal2.open(deployment?.id);
      return;
    }

    const initiatingTransaction = getInitiatingHash(w);
    if (!initiatingTransaction) return;

    const confirmation = await onSubmit();
    if (!confirmation) return;

    // trackEvent({
    //   event: "prove-withdrawal",
    //   network: l1.name,
    //   originNetwork: l2.name,
    //   withdrawalTransactionHash: initiatingTransaction,
    // });

    addProving({ id: w.id, confirmation, chainId: l1.id });

    watchTransaction(
      wagmiConfig,
      undefined,
      chains.to,
      confirmation,
      (oldC, newC) => {
        if (isFailedCall(newC) || isConfirmedFailedTx(newC)) {
          toast({
            title: "Prove failed",
            description: "Please check transaction status in your wallet",
          });
          removeProving(w.id);
        } else if (!isConfirmedSuccessTx(newC)) {
          updateProving(w.id, newC);
        }
      }
    );
  };

  return {
    onProve,
    loading,
  };
}
