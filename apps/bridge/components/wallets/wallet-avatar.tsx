import { useWallet } from "@solana/wallet-adapter-react";
import { useAccount } from "wagmi";

import { useEvmProfile } from "@/hooks/profiles/use-evm-profile";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";

export function EvmWalletAvatar({ className }: { className?: string }) {
  const account = useAccount();
  const evmAddress = account.address;
  const profile = useEvmProfile(evmAddress, !!evmAddress);

  if (!evmAddress) {
    return null;
  }

  return (
    <img
      className={className}
      src={profile.data?.avatar ?? account.connector?.icon}
      alt={`${evmAddress} evm icon`}
    />
  );
}

export function SvmWalletAvatar({ className }: { className?: string }) {
  const { wallet } = useWallet();
  const svmAddress = useSvmAddress();

  if (!wallet || !svmAddress) {
    return null;
  }

  return (
    <img
      className={className}
      src={wallet.adapter.icon}
      alt={`${svmAddress} svm icon`}
    />
  );
}
