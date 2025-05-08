import { createSelectorHooks } from "auto-zustand-selectors-hook";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { Confirmation, Transaction } from "@/types/transaction";
import {
  isFailedCall,
  isNotSubmittedCall,
  isNotSubmittedSafeTx,
  isOptimismForcedWithdrawal,
} from "@/utils/guards";
import { getInitiatingHash } from "@/utils/initiating-tx-hash";

import { ModalsState } from "./modals";

interface PendingTx {
  id: string;
  chainId: number;
  confirmation: Confirmation;
}

const getUniqueConfirmationId = (c: Confirmation): string => {
  if (isNotSubmittedSafeTx(c)) return c.safeTransactionHash;
  if (isNotSubmittedCall(c) || isFailedCall(c)) return c.id;
  return c.transactionHash;
};

interface LocalTransactionsState {
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  removeTransactionByHash: (hash: string, newId: string) => void;
  removeTransactionById: (id: string) => void;
  updateTransaction: (
    oldConfirmation: Confirmation,
    newConfirmation: Confirmation
  ) => void;

  pendingProves: PendingTx[];
  addProving: (tx: PendingTx) => void;
  updateProving: (id: string, confirmation: Confirmation) => void;
  removeProving: (id: string) => void;

  pendingFinalises: PendingTx[];
  addFinalising: (tx: PendingTx) => void;
  updateFinalising: (id: string, confirmation: Confirmation) => void;
  removeFinalising: (id: string) => void;

  logout: () => void;
}

const LocalTransactionsState = create<LocalTransactionsState>()(
  persist(
    (set, get) => ({
      logout: () => {
        set({ transactions: [], pendingFinalises: [], pendingProves: [] });
      },

      transactions: [] as Transaction[],
      addTransaction: (tx) => {
        set((s) => ({ transactions: [tx, ...s.transactions] }));
      },
      removeTransactionById: (id) => {
        set((s) => ({
          transactions: s.transactions.filter((tx) => tx.id !== id),
        }));
      },
      removeTransactionByHash: (hash, newId) => {
        const modalState = ModalsState.getState();

        set((s) => ({
          transactions: s.transactions.filter((tx) => {
            const match = getInitiatingHash(tx) === hash;
            if (match) {
              // if we're replacing a currently viewed transaction
              // update the modal state to reflect the new ID
              if (modalState.activeIds.TransactionDetails === tx.id) {
                modalState.setActiveId("TransactionDetails", newId);
              }

              return false;
            }
            return true;
          }),
        }));
      },
      updateTransaction: (oldConfirmation, newConfirmation) => {
        set((s) => ({
          transactions: s.transactions.map((tx) => {
            const send = isOptimismForcedWithdrawal(tx)
              ? tx.deposit.send
              : tx.send;

            const matches =
              getUniqueConfirmationId(send) ===
              getUniqueConfirmationId(oldConfirmation);

            if (matches) {
              if (isOptimismForcedWithdrawal(tx)) {
                return {
                  ...tx,
                  deposit: {
                    ...tx.deposit,
                    send: newConfirmation,
                  },
                };
              }

              return {
                ...tx,
                send: newConfirmation,
              };
            }

            return tx;
          }),
        }));
      },

      pendingProves: [],
      addProving: (tx) =>
        set((s) => ({
          pendingProves: [...s.pendingProves, tx],
        })),
      updateProving: (id, confirmation) =>
        set((s) => ({
          pendingProves: s.pendingProves.map((p) =>
            id === p.id ? { ...p, confirmation } : p
          ),
        })),
      removeProving: (id) =>
        set((s) => ({
          pendingProves: s.pendingProves.filter((p) => p.id !== id),
        })),

      pendingFinalises: [],
      addFinalising: (tx) =>
        set((s) => ({
          pendingFinalises: [...s.pendingFinalises, tx],
        })),
      updateFinalising: (id, confirmation) =>
        set((s) => ({
          pendingFinalises: s.pendingFinalises.map((p) =>
            id === p.id ? { ...p, confirmation } : p
          ),
        })),
      removeFinalising: (id) =>
        set((s) => ({
          pendingFinalises: s.pendingFinalises.filter((p) => p.id !== id),
        })),
    }),
    {
      name: "local-txns",
      version: 1,
    }
  )
);

export const useLocalTransactions = createSelectorHooks(LocalTransactionsState);
