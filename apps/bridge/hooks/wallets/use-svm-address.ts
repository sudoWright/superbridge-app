import { useWallet } from "@solana/wallet-adapter-react";

export const useSvmAddress = () => {
  const wallet = useWallet();

  return wallet.publicKey?.toBase58();
};
