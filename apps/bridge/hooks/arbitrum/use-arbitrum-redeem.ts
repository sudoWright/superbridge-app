import { Address, encodeFunctionData } from "viem";
import { useAccount, useConfig, useWalletClient } from "wagmi";

import { ArbRetryableTxAbi } from "@/abis/arbitrum/ArbRetryableTx";
import { TransactionDto } from "@/codegen/model";
import { toast } from "@/components/ui/use-toast";
import { useLocalTransactions } from "@/state/local-txs";
import { ArbitrumDepositBridge } from "@/types/transaction";
import {
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
} from "@/utils/guards";

import { useTxFromTo } from "../activity/use-tx-from-to";
import { watchTransaction } from "../use-activity-effects";
import { useSendTransactionDto } from "../use-send-transaction-dto";

export function useRedeemArbitrum(tx: ArbitrumDepositBridge | null) {
  const account = useAccount();
  const wallet = useWalletClient();
  const chains = useTxFromTo(tx);
  const addFinalising = useLocalTransactions.useAddFinalising();
  const removeFinalising = useLocalTransactions.useRemoveFinalising();
  const updateFinalising = useLocalTransactions.useUpdateFinalising();
  const wagmiConfig = useConfig();

  const { loading, onSubmit } = useSendTransactionDto(chains?.to, async () => {
    if (!tx || !chains) throw new Error();

    const dto: TransactionDto = {
      chainId: chains?.to.id,
      data: encodeFunctionData({
        abi: ArbRetryableTxAbi,
        args: [tx.l2TransactionHash as Address],
        functionName: "redeem",
      }),
      to: "0x000000000000000000000000000000000000006e",
    };
    return dto;
  });

  const onRedeem = async () => {
    if (!account.address || !wallet.data || !tx || !chains) {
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

  return { write: onRedeem, isLoading: loading };
}
