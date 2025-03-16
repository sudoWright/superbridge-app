import { useChains } from "@/hooks/use-chains";
import { useModal } from "@/hooks/use-modal";
import { useSwitchChain } from "@/hooks/use-switch-chain";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useEvmWalletModal } from "@/hooks/wallets/use-evm-wallet-modal";

import { NetworkIcon } from "../network-icon";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

export const AddNetworkModal = () => {
  const chains = useChains();
  const evmAddress = useEvmAddress();
  const switchChain = useSwitchChain();
  const evmWalletModal = useEvmWalletModal();

  const modal = useModal("AddNetwork");

  const chain = chains.find((c) => c.id === parseInt(modal.data ?? "0"));

  return (
    <Dialog
      open={modal.isOpen}
      onOpenChange={() => {
        if (evmWalletModal.isOpen) return;
        modal.close();
      }}
    >
      <DialogContent>
        <div className="flex flex-col gap-4 p-6">
          <DialogHeader className="flex flex-col gap-2 items-center text-center pt-10 pb-0">
            <NetworkIcon chain={chain} className="h-16 w-16 rounded-lg" />

            <DialogTitle className="font-heading text-2xl text-pretty">
              {chain?.name}
            </DialogTitle>
            <DialogDescription className="text-xs md:text-sm prose-sm text-pretty text-center text-muted-foreground">
              In order to make transactions on {chain?.name}, and see your
              tokens you will need to add the network to your wallet.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col divide-y divide-border rounded-xl border py-0.5 text-xs">
            <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
              <span>Network name</span>
              <span className="text-muted-foreground text-right">
                {chain?.name}
              </span>
            </div>

            <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
              <span>RPC</span>
              <span className="text-muted-foreground text-right">
                {chain?.rpcUrls.default.http[0]}
              </span>
            </div>

            <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
              <span>Chain ID</span>
              <span className="text-muted-foreground text-right">
                {chain?.id}
              </span>
            </div>

            <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
              <span>Currency Symbol</span>
              <span className="text-muted-foreground text-right">
                {chain?.nativeCurrency.symbol}
              </span>
            </div>

            <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
              <span>Block Explorer</span>
              <span className="text-muted-foreground text-right">
                {chain?.blockExplorers?.default.url}
              </span>
            </div>
          </div>
          <DialogFooter className="p-0">
            <Button
              onClick={() => {
                if (!chain) return;
                switchChain(chain);
                modal.close();
              }}
            >
              Add network to wallet
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
