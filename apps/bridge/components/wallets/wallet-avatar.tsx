import { useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";

import { useEvmProfile } from "@/hooks/profiles/use-evm-profile";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";

export function EvmWalletAvatar({ className }: { className?: string }) {
  const account = useAccount();
  const evmAddress = account.address;
  const profile = useEvmProfile(evmAddress, !!evmAddress);

  const [asyncConnectorIcon, setAsyncConnectorIcon] = useState("");

  useEffect(() => {
    const iconUrl =
      // @ts-expect-error
      account.connector?.iconUrl || account.connector?.rkDetails?.iconUrl;

    if (typeof iconUrl === "function") {
      iconUrl().then((x: any) => {
        if (typeof x === "string") setAsyncConnectorIcon(x);
      });
    }
  }, [account.connector]);

  if (!evmAddress) {
    return null;
  }

  return (
    <img
      className={className}
      src={
        profile.data?.avatar || account.connector?.icon || asyncConnectorIcon
      }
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
