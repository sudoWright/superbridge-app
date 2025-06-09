import { ChainDto } from "@/codegen/model";
import { useIsFlow } from "@/hooks/apps/use-is-flow";
import { useIsPepe } from "@/hooks/apps/use-is-pepe";
import { useChains } from "@/hooks/use-chains";
import { useIsWidget } from "@/hooks/use-is-widget";
import { useModal } from "@/hooks/use-modal";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";

import { NetworkIcon } from "./network-icon";
import { Button } from "./ui/button";

export function Footer() {
  const widget = useIsWidget();
  const isFlow = useIsFlow();
  const isPepe = useIsPepe();
  const chains = useChains();
  const modal = useModal("AddNetwork");
  const evmAddress = useEvmAddress();

  if (widget || !evmAddress) {
    return null;
  }

  let chain: ChainDto | undefined;

  if (isFlow) {
    chain = chains.find((c) => c.id === 747);
  }
  if (isPepe) {
    chain = chains.find((c) => c.id === 3409 || c.id === 97741);
  }

  if (!chain) {
    return null;
  }

  return (
    <footer className="flex justify-between items-center p-3 md:p-6 fixed bottom-0 left-0 w-screen">
      <Button
        size={"xs"}
        variant={"secondary"}
        className="mt-2 flex gap-0.5 text-[11px] leading-none py-1.5 h-auto text-muted-foreground bg-card shadow-sm"
        onClick={() => modal.open(chain.id.toString())}
      >
        <NetworkIcon
          chain={chain}
          className="rounded-full w-3.5 h-3.5 -translate-x-1"
        />
        <span>Add {chain.name}</span>
      </Button>
    </footer>
  );
}
