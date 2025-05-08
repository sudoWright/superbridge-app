import { Transaction } from "@/types/transaction";
import {
  isConfirmedSuccessTx,
  isHyperlaneBridge,
  isLzBridge,
  isSubmittedTx,
} from "@/utils/guards";

export const useTxProviderExplorerLink = (
  tx: Transaction | null | undefined
) => {
  if (tx && isHyperlaneBridge(tx) && tx.hyperlaneMessageId)
    return `https://explorer.hyperlane.xyz/message/${tx.hyperlaneMessageId}`;

  if (
    tx &&
    isLzBridge(tx) &&
    (isSubmittedTx(tx.send) || isConfirmedSuccessTx(tx.send))
  ) {
    return `https://layerzeroscan.com/tx/${tx.send.transactionHash}`;
  }

  return null;
};
