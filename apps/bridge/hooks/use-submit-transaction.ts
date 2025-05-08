import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction, VersionedTransaction } from "@solana/web3.js";
import {
  useAccount,
  useSendCalls,
  useSendTransaction,
  useWalletClient,
} from "wagmi";

import { ChainDto } from "@/codegen/model";
import {
  newNotSubmittedCall,
  newNotSubmittedSafeTx,
  newSubmittedTx,
} from "@/types/transaction";
import { isSafeTx } from "@/utils/wait-for-safe-tx";

import {
  useIsContractAccount,
  useSupportsSendCalls,
} from "./use-is-contract-account";
import { useSwitchChain } from "./use-switch-chain";

export const useSubmitTransactionEvm = (chain: ChainDto | null | undefined) => {
  const account = useAccount();
  const wallet = useWalletClient();
  const switchChain = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const isContractAccount = useIsContractAccount();

  const supportsSendCalls = useSupportsSendCalls();
  const { sendCallsAsync } = useSendCalls();

  return async (params: {}) => {
    if (!chain || !wallet.data) return;

    if (chain?.id !== account.chainId || chain?.id !== wallet.data?.chain.id) {
      await switchChain(chain);
    }

    if (supportsSendCalls && Array.isArray(params) && params.length > 1) {
      const { id } = await sendCallsAsync({
        calls: params,
        forceAtomic: true,
      });

      return newNotSubmittedCall({ id });
    }

    const hash = await sendTransactionAsync(params);

    if (isContractAccount && (await isSafeTx(chain.id, hash))) {
      return newNotSubmittedSafeTx({
        safeTransactionHash: hash,
      });
    }

    return newSubmittedTx({ transactionHash: hash });
  };
};

export const useSubmitTransactionSvm = (chain: ChainDto | null) => {
  const { connection } = useConnection();
  const { sendTransaction } = useWallet();

  return async (params: string) => {
    const [
      {
        context: { slot: minContextSlot },
        value: { blockhash, lastValidBlockHeight },
      },
    ] = await Promise.all([
      connection.getLatestBlockhashAndContext("confirmed"),
    ]);

    let tx: Transaction | VersionedTransaction | null = null;

    try {
      tx = Transaction.from(Buffer.from(params, "base64"));
    } catch {}
    try {
      tx = VersionedTransaction.deserialize(
        new Uint8Array(Buffer.from(params, "base64"))
      );
    } catch {}

    if (!tx) {
      throw new Error("Invalid transaction");
    }

    const signature = await sendTransaction(tx, connection, {
      minContextSlot,
      preflightCommitment: "confirmed",
      skipPreflight: true,
    });

    return newSubmittedTx({
      transactionHash: signature,
      svm: {
        blockhash,
        lastValidBlockHeight,
        signature,
      },
    });
  };
};
