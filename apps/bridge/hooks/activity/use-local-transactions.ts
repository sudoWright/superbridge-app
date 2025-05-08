import { useMemo } from "react";

import { useLocalTransactions as useLocalTransactionsState } from "@/state/local-txs";
import { isAddressEqual } from "@/utils/is-address-equal";

import { useEvmAddress } from "../wallets/use-evm-address";
import { useSvmAddress } from "../wallets/use-svm-address";
import { getTxRecipient } from "./use-tx-recipient";
import { getTxSender } from "./use-tx-sender";

export const useLocalTransactions = () => {
  const allLocal = useLocalTransactionsState.useTransactions();
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();

  return useMemo(
    () =>
      allLocal.filter((tx) => {
        const svmSender = getTxSender(tx, { solana: true });
        const evmSender = getTxSender(tx, { solana: undefined });
        const svmRecipient = getTxRecipient(tx, { solana: true });
        const evmRecipient = getTxRecipient(tx, { solana: undefined });

        return (
          isAddressEqual(
            { solana: true },
            svmSender,
            { solana: true },
            svmAddress
          ) ||
          isAddressEqual(
            { solana: true },
            svmRecipient,
            { solana: true },
            svmAddress
          ) ||
          isAddressEqual(
            { solana: undefined },
            evmSender,
            { solana: undefined },
            evmAddress
          ) ||
          isAddressEqual(
            { solana: undefined },
            evmRecipient,
            { solana: undefined },
            evmAddress
          )
        );
      }),
    [allLocal, evmAddress, svmAddress]
  );
};
