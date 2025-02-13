import { useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Drawer } from "vaul";
import { mainnet } from "viem/chains";
import { useDisconnect } from "wagmi";

import { ChainDto } from "@/codegen/model";
import { useDeployments } from "@/hooks/deployments/use-deployments";
import { useEvmProfile } from "@/hooks/profiles/use-evm-profile";
import { useChains } from "@/hooks/use-chains";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useEvmWalletModal } from "@/hooks/wallets/use-evm-wallet-modal";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";
import { useSvmWalletModal } from "@/hooks/wallets/use-svm-wallet-modal";
import { useConfigState } from "@/state/config";
import { formatAddress } from "@/utils/format-address";

import { IconClose } from "../icons";
import { NetworkIcon } from "../network-icon";
import { Button } from "../ui/button";
import { EvmWalletAvatar, SvmWalletAvatar } from "./wallet-avatar";

/**
 * If rollup deployment, use L1 chain ID
 * otherwise just use Ethereum
 */
const useDefaultEvmChain = () => {
  const chains = useChains();
  const deployments = useDeployments();

  const deploymentL1ChainId = deployments[0]?.l1ChainId;
  if (deploymentL1ChainId)
    return chains.find((c) => c.id === deploymentL1ChainId);

  return mainnet as unknown as ChainDto;
};

export function WalletsDrawer() {
  const { t } = useTranslation();
  const svmWalletModal = useSvmWalletModal();
  const evmWalletModal = useEvmWalletModal();
  const { disconnect: disconnectEvm } = useDisconnect();
  const open = useConfigState.useWalletDrawer();
  const setOpen = useConfigState.useSetWalletDrawer();
  const { disconnect: disconnectSvm } = useWallet();

  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();

  const chains = useChains();

  const defaultEvmChain = useDefaultEvmChain();
  const evmProfileData = useEvmProfile(evmAddress, !!evmAddress);

  const evmChains = chains.filter((x) => !x.solana);
  const svmChains = chains.filter((x) => x.solana);

  const [direction, setDirection] = useState<any>("right");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setDirection("bottom");
      } else {
        setDirection("right");
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <Drawer.Root
      direction={direction}
      modal
      open={open}
      onClose={() => {
        if (evmWalletModal.isOpen || svmWalletModal.isOpen) return;
        setOpen(false);
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-10 backdrop-blur  bg-white/0" />
        <Drawer.Content className="w-full md:max-w-[480px] fixed top-auto md:top-0 right-0 bottom-0 md:bottom-auto outline-none z-20 p-0 md:p-5 flex flex-col">
          <div className="p-6 bg-card rounded-tr-3xl rounded-tl-3xl md:rounded-br-3xl md:rounded-bl-3xl shadow-sm mt-auto md:mt-0">
            <div className="flex items-center justify-between pb-4">
              <Drawer.Title className="font-heading text-lg ml-2">
                {t("walletsDrawer.title")}
              </Drawer.Title>

              <Drawer.Close className="w-10 h-10 shrink-0 flex items-center justify-center bg-muted rounded-full hover:scale-105 transition-all">
                <IconClose className="w-3.5 h-3.5 fill-foreground" />
              </Drawer.Close>
            </div>

            <div className="flex flex-col gap-2">
              {evmChains.length !== 0 && (
                <div>
                  {evmAddress ? (
                    <div className="flex items-center justify-between bg-muted rounded-xl p-4">
                      <div className="flex items-center gap-2">
                        <EvmWalletAvatar className="h-8 w-8 rounded-full" />
                        <div className="flex gap-1.5 items-center">
                          <h3 className="text-base font-heading leading-none">
                            {evmProfileData.data?.name ??
                              formatAddress(evmAddress)}
                          </h3>
                          <span className="text-xs font-heading text-muted-foreground leading-none">
                            EVM
                          </span>
                        </div>
                      </div>

                      <Button
                        onClick={() => disconnectEvm()}
                        variant={"secondary"}
                        size={"xs"}
                        className="bg-card"
                      >
                        <IconClose className="w-2.5 h-2.5 fill-muted-foreground" />
                      </Button>
                    </div>
                  ) : (
                    <div className="bg-muted rounded-xl p-4 flex items-start gap-4 justify-between">
                      <div className="flex gap-2">
                        <div className="relative w-8 h-8 shrink-0">
                          <NetworkIcon
                            key={2}
                            chain={defaultEvmChain}
                            className="h-8 w-8 rounded-sm shadow-sm"
                          />
                        </div>
                        <div className="grid gap-0.5">
                          <h3 className="font-heading text-base leading-none">
                            {defaultEvmChain?.name}{" "}
                            <span className="text-xs text-muted-foreground">
                              EVM
                            </span>
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {t("walletsDrawer.evmDescription", {
                              chain: defaultEvmChain?.name,
                            })}
                          </p>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => {
                          if (svmWalletModal.isOpen || evmWalletModal.isOpen)
                            return;
                          evmWalletModal.open?.();
                        }}
                      >
                        Connect
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {svmChains.length !== 0 && (
                <div>
                  {svmAddress ? (
                    <div className="flex items-center justify-between bg-muted rounded-xl p-4">
                      <div className="flex items-center gap-2">
                        <SvmWalletAvatar className="h-8 w-8 rounded-full" />
                        <div className="flex gap-1.5 items-center">
                          <h3 className="text-base font-heading leading-none">
                            {formatAddress(svmAddress)}
                          </h3>
                          <span className="text-xs font-heading text-muted-foreground leading-none">
                            SVM
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => disconnectSvm()}
                        variant={"secondary"}
                        size={"xs"}
                        className="bg-card"
                      >
                        <IconClose className="w-2.5 h-2.5 fill-muted-foreground" />
                      </Button>
                    </div>
                  ) : (
                    <div className="bg-muted rounded-xl p-4 flex items-start gap-4 justify-between">
                      <div className="flex gap-2">
                        <NetworkIcon
                          key={1}
                          chain={svmChains[0]}
                          className="h-8 w-8 rounded-sm shadow-sm"
                        />
                        <div className="grid gap-0.5">
                          <h3 className="font-heading text-base leading-none">
                            Solana{" "}
                            <span className="text-xs text-muted-foreground">
                              SVM
                            </span>
                          </h3>

                          <div className="text-xs text-muted-foreground">
                            {t("walletsDrawer.svmDescription")}
                          </div>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => {
                          if (svmWalletModal.isOpen || evmWalletModal.isOpen)
                            return;
                          svmWalletModal.open();
                        }}
                      >
                        {t("buttons.connect")}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
