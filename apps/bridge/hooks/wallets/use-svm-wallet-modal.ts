import { useWalletModal } from "@solana/wallet-adapter-react-ui";

export function useSvmWalletModal() {
  const { setVisible, visible } = useWalletModal();

  return {
    isOpen: visible,
    open: () => setVisible(true),
  };
}
