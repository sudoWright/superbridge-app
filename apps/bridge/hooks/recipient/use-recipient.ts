import { useAccount } from "wagmi";

import { useConfigState } from "@/state/config";
import { isValidAddress } from "@/utils/is-valid-address";

import { useFromChain, useToChain } from "../use-chain";
import { useIsContractAccount } from "../use-is-contract-account";
import { useSvmAddress } from "../wallets/use-svm-address";

export const useRecipient = () => {
  const to = useToChain();
  const evmAddress = useAccount().address;
  const svmAddress = useSvmAddress();
  const isContractAccount = useIsContractAccount();

  const recipientAddress = useConfigState.useRecipientAddress();

  if (recipientAddress) {
    if (isValidAddress(to, recipientAddress)) return recipientAddress;
    return undefined;
  }

  if (to?.solana) return svmAddress;
  if (isContractAccount) return undefined;
  return evmAddress;
};

export const useSender = () => {
  const from = useFromChain();
  const evmAddress = useAccount().address;
  const svmAddress = useSvmAddress();

  return from?.solana ? svmAddress : evmAddress;
};
