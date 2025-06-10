import { useConfig } from "wagmi";

import { useBridgeControllerGetCctpV2MintTransaction } from "@/codegen";
import { toast } from "@/components/ui/use-toast";
import { useTrackEvent } from "@/hooks/use-track-event";
import { useLocalTransactions } from "@/state/local-txs";
import { CctpV2FastBridge, CctpV2StandardBridge } from "@/types/transaction";
import { isConfirmedFailedTx, isFailedCall } from "@/utils/guards";
import { getInitiatingHash } from "@/utils/initiating-tx-hash";

import { useTxFromTo } from "../activity/use-tx-from-to";
import { watchTransaction } from "../use-activity-effects";
import { useSendTransactionDto } from "../use-send-transaction-dto";

export function useMintCctpV2(
  tx: CctpV2FastBridge | CctpV2StandardBridge | null
) {
  const chains = useTxFromTo(tx);
  const addFinalising = useLocalTransactions.useAddFinalising();
  const updateFinalising = useLocalTransactions.useUpdateFinalising();
  const removeFinalising = useLocalTransactions.useRemoveFinalising();
  const finaliseTransaction = useBridgeControllerGetCctpV2MintTransaction();
  const trackEvent = useTrackEvent();
  const wagmiConfig = useConfig();

  const { loading, onSubmit } = useSendTransactionDto(chains?.to, async () => {
    if (!tx) throw new Error("No tx");
    return finaliseTransaction
      .mutateAsync({ data: { id: tx.id } })
      .then((x) => x.data);
  });

  const write = async () => {
    if (!chains || !tx) return;
    const initiatingHash = getInitiatingHash(tx);
    if (!initiatingHash) return;
    const confirmation = await onSubmit();
    if (confirmation) {
      // trackEvent({
      //   event: "cctp-mint",
      //   burnNetwork: chains.from.name,
      //   network: chains.to.name,
      //   burnTransactionHash: initiatingHash,
      // });

      watchTransaction(
        wagmiConfig,
        undefined,
        chains.to,
        confirmation,
        (oldC, newC) => {
          if (isFailedCall(newC) || isConfirmedFailedTx(newC)) {
            toast({
              title: "CCTP mint failed",
              description: "Please check transaction status in your wallet",
            });
            removeFinalising(tx.id);
          } else {
            updateFinalising(tx.id, newC);
          }
        }
      );

      addFinalising({ id: tx.id, chainId: chains.to.id, confirmation });
    }
  };

  return {
    write,
    loading,
  };
}
