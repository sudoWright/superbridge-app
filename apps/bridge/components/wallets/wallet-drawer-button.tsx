import clsx from "clsx";

import { useIsWidget } from "@/hooks/use-is-widget";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";
import { useConfigState } from "@/state/config";

import { IconWallet } from "../icons";
import { Button } from "../ui/button";
import { EvmWalletAvatar, SvmWalletAvatar } from "./wallet-avatar";

export function WalletDrawerButton() {
  const setWalletDrawer = useConfigState.useSetWalletDrawer();
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();
  const isWidget = useIsWidget();

  return (
    <Button
      onClick={() => {
        setWalletDrawer(true);
      }}
      className={clsx(
        "flex items-center gap-2 text-foreground h-10 px-5 rounded-full transition-all hover:scale-105",
        isWidget ? "bg-muted" : "bg-card"
      )}
    >
      {!svmAddress && !evmAddress ? (
        <span>Connect</span>
      ) : (
        <div className="flex relative -ml-2 [&>*:nth-child(1)]:z-10 [&>*:nth-child(2)]:-translate-x-1">
          <EvmWalletAvatar className="h-6 w-6 rounded-full" />
          <SvmWalletAvatar className="h-6 w-6 rounded-full" />
        </div>
      )}

      <IconWallet className="w-5 h-5 fill-foreground" />
    </Button>
  );
}
