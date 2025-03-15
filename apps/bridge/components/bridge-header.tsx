import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useAccount, useDisconnect } from "wagmi";

import { useIsHyperlanePlayground } from "@/hooks/apps/use-is-hyperlane";
import { useIsSuperbridge } from "@/hooks/apps/use-is-superbridge";
import { useChains } from "@/hooks/use-chains";
import { useIsWidget } from "@/hooks/use-is-widget";
import { useSupportsOnRamp } from "@/hooks/use-metadata";
import { useModal } from "@/hooks/use-modal";
import { useTransactions } from "@/hooks/use-transactions";
import { useConfigState } from "@/state/config";
import { useInjectedStore } from "@/state/injected";

import { TestnetBadge } from "./badges/testnet-badge";
import { HeaderLinks } from "./header/header-links";
import { IconActivity, IconSettings, IconSpinner } from "./icons";
import { WalletDrawerButton } from "./wallets/wallet-drawer-button";

export const BridgeHeader = () => {
  const { t } = useTranslation();
  const setDisplayTransactions = useConfigState.useSetDisplayTransactions();
  const setFiatOnramp = useConfigState.useSetFiatOnramp();
  const settingsModal = useModal("Settings");
  const legalModal = useModal("Legal");

  const { inProgressCount, actionRequiredCount } = useTransactions();

  const superbridgeTestnets = useInjectedStore((s) => s.superbridgeTestnets);
  const isSuperbridge = useIsSuperbridge();
  const isHyperlanePlayground = useIsHyperlanePlayground();
  const fiatOnramp = useConfigState.useFiatOnramp();

  const chains = useChains();
  const isTestnet = !!chains.find((x) => x.testnet);

  const isWidget = useIsWidget();
  const account = useAccount();
  const supportsOnRamp = useSupportsOnRamp();
  const { disconnect } = useDisconnect();

  const testnetBadge =
    (isSuperbridge && superbridgeTestnets) ||
    (!isHyperlanePlayground && isTestnet);

  return (
    <>
      <div
        className={clsx(
          "flex items-center justify-between gap-2 w-full",
          isWidget ? "pt-4 -mb-2 px-4" : "px-0.5"
        )}
      >
        {supportsOnRamp ? (
          <div className="flex gap-1 items-center">
            <button
              onClick={() => setFiatOnramp(false)}
              className={clsx(
                "text-sm font-button overflow-hidden relative after:absolute after:content-[''] after:bg-card after:inset-0 after:opacity-10 px-4 h-8 rounded-full hover:scale-105 origin-bottom transition-all after:transition-all",
                !fiatOnramp && "after:opacity-100 shadow-xs"
              )}
            >
              <span className="relative z-10">Bridge</span>
            </button>

            <button
              onClick={() => setFiatOnramp(true)}
              className={clsx(
                "text-sm font-button overflow-hidden relative after:absolute after:content-[''] after:bg-card after:inset-0 after:opacity-10 px-4 h-8 rounded-full hover:scale-105 origin-bottom transition-all after:transition-all",
                fiatOnramp && "after:opacity-100 shadow-xs"
              )}
            >
              <span className="relative z-10">Buy</span>
            </button>
          </div>
        ) : testnetBadge ? (
          <div className="pl-0.5">
            <TestnetBadge />
          </div>
        ) : null}

        <div
          className={clsx(
            "flex gap-1.5 items-center",
            isWidget ? "mr-auto" : "ml-auto"
          )}
        >
          <button
            className={clsx(
              inProgressCount > 0 ? "bg-card pr-3 pl-2" : "bg-card",
              isWidget ? "bg-muted" : "bg-card",
              "group hover:scale-105 transition-all flex items-center gap-1.5 text-foreground rounded-full transition-all rounded-full py-1.5 px-2 bg-card font-button"
            )}
            onClick={() => setDisplayTransactions(true)}
          >
            <IconActivity
              className={clsx(
                inProgressCount > 0
                  ? "fill-foreground"
                  : "fill-muted-foreground",
                "group-hover:fill-foreground group-hover:animate-wiggle-waggle transition-all h-5 w-5 shrink-0"
              )}
            />
            {inProgressCount > 0 && (
              <div className="flex items-center gap-1.5 pr-1.5 pl-2.5 h-5 rounded-full bg-primary -mr-1">
                <span className="text-[11px] whitespace-nowrap tracking-tight leading-none text-primary-foreground">
                  {actionRequiredCount > 0 ? "Action needed" : inProgressCount}
                </span>
                <IconSpinner className="w-2.5 h-2.5 text-primary-foreground" />
              </div>
            )}
          </button>
          <button
            className={clsx(
              "group hover:scale-105 transition-all flex items-center justify-center py-1.5 px-2  rounded-full",
              isWidget ? "bg-muted" : "bg-card"
            )}
            onClick={() => settingsModal.open()}
          >
            <IconSettings className="fill-muted-foreground group-hover:fill-foreground transition-all group-hover:rotate-[15deg] group-hover:scale-105 h-5 w-5 shrink-0" />
          </button>
        </div>
        {isWidget && (
          <div className="flex gap-1.5 items-center">
            <WalletDrawerButton />
            <HeaderLinks />
          </div>
        )}
      </div>
    </>
  );
};
