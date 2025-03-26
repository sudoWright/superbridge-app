import { useBridgeControllerGetProveTransaction } from "@/codegen";
import { BridgeWithdrawalDto } from "@/codegen/model";
import { useTrackEvent } from "@/hooks/use-track-event";
import { usePendingTransactions } from "@/state/pending-txs";

import { useDeploymentById } from "../deployments/use-deployment-by-id";
import { useChainsForDeployment } from "../deployments/use-deployment-chains";
import { useFaultProofsWithdrawingBlocked } from "../fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useFaultProofsUpgradeWithdrawingBlocked2 } from "../fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { useModal } from "../use-modal";
import { useSendTransactionDto } from "../use-send-transaction-dto";

export function useProveOptimism(w: BridgeWithdrawalDto | undefined) {
  const deployment = useDeploymentById(w?.deploymentId);
  const chains = useChainsForDeployment(w?.deploymentId);
  const setProving = usePendingTransactions.useSetProving();
  const blockProvingModal = useModal("BlockProving");
  const blockProvingModal2 = useModal("BlockProving2");
  const getProveTransaction = useBridgeControllerGetProveTransaction();
  const faultProofsWithdrawingBlocked =
    useFaultProofsWithdrawingBlocked(deployment);
  const faultProofsWithdrawingBlocked2 =
    useFaultProofsUpgradeWithdrawingBlocked2(deployment);
  const { loading, onSubmit } = useSendTransactionDto(chains?.l1, () => {
    if (!w) throw new Error();
    return getProveTransaction.mutateAsync({
      data: { id: w.id },
    });
  });
  const trackEvent = useTrackEvent();

  const onProve = async () => {
    if (!w) {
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

    const hash = await onSubmit();
    if (hash) {
      trackEvent({
        event: "prove-withdrawal",
        network: chains?.l1.name ?? "",
        originNetwork: chains?.l2.name ?? "",
        withdrawalTransactionHash: w.withdrawal.transactionHash,
      });
      setProving(w.id, hash);
    }
  };

  return {
    onProve,
    loading,
  };
}
