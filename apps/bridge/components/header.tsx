import { ConnectButton } from "@rainbow-me/rainbowkit";

import { useIsSuperbridge } from "@/hooks/apps/use-is-superbridge";
import { useDeployments } from "@/hooks/deployments/use-deployments";
import { useHasSvmChain } from "@/hooks/svm/use-has-svm-chain";
import { useIsWidget } from "@/hooks/use-is-widget";
import { useNavIcon } from "@/hooks/use-theme";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";
import { useConfigState } from "@/state/config";

import { TokenBanner } from "./banners/token-banner";
import { HeaderLinks } from "./header/header-links";
import { IconWallet, SBLogo, SBLogoSmall } from "./icons";
import { Button } from "./ui/button";
import { EvmWalletAvatar, SvmWalletAvatar } from "./wallets/wallet-avatar";

function WalletDrawerButton() {
  const setWalletDrawer = useConfigState.useSetWalletDrawer();
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();

  return (
    <Button
      onClick={() => {
        setWalletDrawer(true);
      }}
      className="flex items-center gap-2 bg-card text-foreground h-10 px-5 rounded-full transition-all hover:scale-105"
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

export function Header() {
  const deployments = useDeployments();
  const isSuperbridge = useIsSuperbridge();
  const navIcon = useNavIcon();
  const hasSvmChain = useHasSvmChain();

  const widget = useIsWidget();

  if (widget) {
    return null;
  }

  return (
    <nav className="flex justify-between items-center p-3 md:p-6 fixed top-0 left-0 w-screen z-10">
      <div>
        {isSuperbridge ? (
          <div className="flex gap-2 items-center">
            <SBLogo className="hidden md:inline-flex h-9 w-auto transform-gpu overflow-visible -ml-1" />
            <SBLogoSmall className="md:hidden h-9 w-auto -ml-0.5" />
          </div>
        ) : (
          <img
            src={navIcon}
            width="0"
            height="0"
            sizes="100vw"
            alt={deployments[0]?.name}
            draggable={false}
            className="inline-flex w-auto max-w-40 h-8"
          />
        )}
      </div>

      <TokenBanner />

      <div className="flex gap-2">
        {hasSvmChain ? (
          <WalletDrawerButton />
        ) : (
          <ConnectButton
            chainStatus="icon"
            label="Connect"
            showBalance={{ smallScreen: false, largeScreen: false }}
            accountStatus={{
              smallScreen: "avatar",
              largeScreen: "avatar",
            }}
          />
        )}

        <HeaderLinks />
      </div>
    </nav>
  );
}
