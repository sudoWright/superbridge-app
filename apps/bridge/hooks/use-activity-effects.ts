import { useConnection } from "@solana/wallet-adapter-react";
import { Connection } from "@solana/web3.js";
import {
  Config,
  getCallsStatus,
  getTransactionReceipt,
  waitForTransactionReceipt,
} from "@wagmi/core";
import { useEffect } from "react";
import { Hex, withTimeout } from "viem";
import { useConfig } from "wagmi";

import { ChainDto, RouteProvider, TransactionStatus } from "@/codegen/model";
import { useLocalTransactions } from "@/state/local-txs";
import {
  Confirmation,
  newFailedCall,
  newSubmittedTx,
} from "@/types/transaction";
import {
  isConfirmedFailedTx,
  isFailedCall,
  isForcedWithdrawal,
  isNotSubmittedCall,
  isNotSubmittedSafeTx,
  isOptimismForcedWithdrawal,
  isOptimismWithdrawal,
  isSubmittedTx,
} from "@/utils/guards";
import { getInitiatingHash } from "@/utils/initiating-tx-hash";
import { useNotifyRelayApi } from "@/utils/relay/notify-relay-api";
import { getOnchainHashFromSafeHash } from "@/utils/wait-for-safe-tx";

import { useChains } from "./use-chains";
import { useTransactions } from "./use-transactions";

const logging = process.env["NODE_ENV"] === "development";
const log = (...args: any[]) => {
  if (logging) console.log("[watchTransaction]", ...args);
};

export const watchTransaction = async (
  wagmiConfig: Config,
  connection: Connection | undefined,
  chain: ChainDto,
  confirmation: Confirmation,
  onUpdate: (
    oldConfirmation: Confirmation,
    newConfirmation: Confirmation
  ) => void
): Promise<void> => {
  log("watching", chain.id, confirmation);

  if (chain.solana) {
    if (!connection) {
      log("missing SVM connection object");
      return;
    }

    if (isSubmittedTx(confirmation)) {
      const response = await withTimeout(
        () => connection.confirmTransaction(confirmation.transactionHash),
        { timeout: 5000 }
      ).catch(() => null);

      if (!response) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        return watchTransaction(
          wagmiConfig,
          connection,
          chain,
          confirmation,
          onUpdate
        );
      }

      if (response.value.err) {
        log("SubmittedTx (svm)", confirmation.transactionHash, "error");
        onUpdate(confirmation, {
          timestamp: Date.now(),
          status: TransactionStatus.reverted,
          transactionHash: confirmation.transactionHash,
        });
      } else {
        log("SubmittedTx (svm)", confirmation.transactionHash, "success");
        onUpdate(confirmation, {
          timestamp: Date.now(),
          status: TransactionStatus.confirmed,
          transactionHash: confirmation.transactionHash,
        });
      }
    }

    return;
  }

  if (isNotSubmittedCall(confirmation)) {
    log("NotSubmittedCall", confirmation.id);
    const calls = await withTimeout(
      () =>
        getCallsStatus(wagmiConfig, {
          id: confirmation.id,
        }),
      { timeout: 5000 }
    ).catch(() => null);

    const hash = calls?.receipts?.[0]?.transactionHash;

    if (calls?.status === "failure") {
      log("NotSubmittedCall", confirmation.id, "failed");
      onUpdate(
        confirmation,
        newFailedCall({ failed: true, id: confirmation.id })
      );
      return;
    }

    if (calls?.status === "success" && hash) {
      log("NotSubmittedCall", confirmation.id, "success", hash);

      const newConfirmation = newSubmittedTx({
        transactionHash: hash,
      });
      onUpdate(confirmation, newConfirmation);
      return watchTransaction(
        wagmiConfig,
        connection,
        chain,
        newConfirmation,
        onUpdate
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
    return watchTransaction(
      wagmiConfig,
      connection,
      chain,
      confirmation,
      onUpdate
    );
  }

  if (isNotSubmittedSafeTx(confirmation)) {
    log("NotSubmittedSafeTx", confirmation.safeTransactionHash);
    const hash = await withTimeout(
      () =>
        getOnchainHashFromSafeHash(chain.id, confirmation.safeTransactionHash),
      {
        timeout: 5000,
      }
    ).catch(() => null);

    log("NotSubmittedSafeTx got onchain hash", hash);

    if (hash) {
      const newConfirmation = newSubmittedTx({
        transactionHash: hash,
      });
      onUpdate(confirmation, newConfirmation);
      return watchTransaction(
        wagmiConfig,
        connection,
        chain,
        newConfirmation,
        onUpdate
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
    return watchTransaction(
      wagmiConfig,
      connection,
      chain,
      confirmation,
      onUpdate
    );
  }

  if (isSubmittedTx(confirmation)) {
    log("SubmittedTx", confirmation.transactionHash);
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      chainId: chain.id,
      hash: confirmation.transactionHash as Hex,
      onReplaced: ({ transaction }) => {
        log(
          "SubmittedTx",
          confirmation.transactionHash,
          "replaced",
          transaction.hash
        );
        onUpdate(
          confirmation,
          newSubmittedTx({
            transactionHash: transaction.hash,
          })
        );
      },
    })
      .catch(() =>
        getTransactionReceipt(wagmiConfig, {
          chainId: chain.id,
          hash: confirmation.transactionHash as Hex,
        }).catch(() => null)
      )
      .catch(() => null);

    log("SubmittedTx resolved with receipt", receipt?.status);

    if (receipt?.status === "reverted") {
      onUpdate(confirmation, {
        timestamp: Date.now(),
        status: TransactionStatus.reverted,
        transactionHash: confirmation.transactionHash,
      });
    }

    if (receipt?.status === "success") {
      onUpdate(confirmation, {
        timestamp: Date.now(),
        status: TransactionStatus.confirmed,
        transactionHash: confirmation.transactionHash,
      });
    }
  }
};

const isTooOld = (timestamp: number) => {
  return timestamp < Date.now() - 1000 * 60 * 30;
};

export const useActivityEffects = () => {
  const { transactions } = useTransactions();
  const wagmiConfig = useConfig();
  const notifyRelayApi = useNotifyRelayApi();
  const chains = useChains();
  const { connection } = useConnection();

  const pendingTransactions = useLocalTransactions.useTransactions();
  const removeFinalising = useLocalTransactions.useRemoveFinalising();
  const removeProving = useLocalTransactions.useRemoveProving();
  const removePending = useLocalTransactions.useRemoveTransactionByHash();
  const removePendingById = useLocalTransactions.useRemoveTransactionById();
  const pendingProves = useLocalTransactions.usePendingProves();
  const updatePendingProve = useLocalTransactions.useUpdateProving();
  const pendingFinalises = useLocalTransactions.usePendingFinalises();
  const updatePendingFinalise = useLocalTransactions.useUpdateFinalising();
  const updateTransaction = useLocalTransactions.useUpdateTransaction();

  // handle updates from indexer
  useEffect(() => {
    transactions.forEach((tx) => {
      const hash = getInitiatingHash(tx);
      if (hash) {
        removePending(hash, tx.id);
      }

      if (isOptimismForcedWithdrawal(tx)) {
        if (tx.withdrawal?.prove) removeProving(tx.id);
        if (tx.withdrawal?.receive) removeFinalising(tx.id);
        return;
      }

      if (isOptimismWithdrawal(tx) && tx.prove) {
        removeProving(tx.id);
      }

      if (tx.receive) removeFinalising(tx.id);
    });
  }, [transactions, removePending, removeProving, removeFinalising]);

  // watch previously submitted transactions
  useEffect(() => {
    pendingTransactions.map(async (b) => {
      const confirmation = isForcedWithdrawal(b) ? b.deposit.send : b.send;

      if (isTooOld(confirmation.timestamp)) {
        removePendingById(b.id);
        return;
      }

      const fromChainId = isForcedWithdrawal(b)
        ? b.deposit.fromChainId
        : b.fromChainId;

      const fromChain = chains.find((c) => c.id === fromChainId);
      if (!fromChain) {
        return;
      }

      watchTransaction(
        wagmiConfig,
        connection,
        fromChain,
        confirmation,
        (oldConfirmation, newConfirmation) => {
          updateTransaction(oldConfirmation, newConfirmation);

          if (isSubmittedTx(newConfirmation)) {
            if (b.provider === RouteProvider.Relay) {
              notifyRelayApi(fromChainId, newConfirmation.transactionHash);
            }
          }
        }
      );
    });

    pendingProves.map(({ id, chainId, confirmation }) => {
      if (isTooOld(confirmation.timestamp)) {
        removeProving(id);
        return;
      }

      const chain = chains.find((c) => c.id === chainId);
      if (!chain) return;

      watchTransaction(
        wagmiConfig,
        connection,
        chain,
        confirmation,
        (_oldConfirmation, newConfirmation) => {
          if (
            isFailedCall(newConfirmation) ||
            isConfirmedFailedTx(newConfirmation)
          ) {
            removeProving(id);
          } else {
            updatePendingProve(id, newConfirmation);
          }
        }
      ).catch(() => null);
    });

    pendingFinalises.map(({ id, chainId, confirmation }) => {
      if (isTooOld(confirmation.timestamp)) {
        removeFinalising(id);
        return;
      }

      const chain = chains.find((c) => c.id === chainId);
      if (!chain) return;

      watchTransaction(
        wagmiConfig,
        connection,
        chain,
        confirmation,
        (_oldConfirmation, newConfirmation) => {
          if (
            isFailedCall(newConfirmation) ||
            isConfirmedFailedTx(newConfirmation)
          ) {
            removeFinalising(id);
          } else {
            updatePendingFinalise(id, newConfirmation);
          }
        }
      ).catch(() => null);
    });
  }, []);
};
