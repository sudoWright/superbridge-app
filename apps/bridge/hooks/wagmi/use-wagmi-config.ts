import { toPrivyWallet } from "@privy-io/cross-app-connect/rainbow-kit";
import { getDefaultConfig, getDefaultWallets } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import {
  binanceWallet,
  okxWallet,
  phantomWallet,
  safeWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { useMemo } from "react";
import { fallback, http } from "wagmi";
import { Chain, mainnet } from "wagmi/chains";

import { chainIcons } from "@/config/chain-icon-overrides";
import { useMetadata } from "@/hooks/use-metadata";

import { useIsDoma } from "../apps/use-is-doma";
import { useIsEchos } from "../apps/use-is-echos";
import { useIsMyShell } from "../apps/use-is-myshell";
import { useIsSuperbridge } from "../apps/use-is-superbridge";
import { useIsTester } from "../apps/use-is-tester";
import { useAllDeployments } from "../deployments/use-all-deployments";
import { useAllChains } from "../use-chains";

export function useWagmiConfig() {
  const chains = useAllChains();
  const allDeployments = useAllDeployments();
  const metadata = useMetadata();
  const isSuperbridge = useIsSuperbridge();
  const isEchos = useIsEchos();
  const isMyShell = useIsMyShell();
  const isTester = useIsTester();
  const isDoma = useIsDoma();

  return useMemo(() => {
    const chainsWithIcons: Chain[] = chains
      .filter((c) => !c.solana)
      .map((c) => {
        // if (c.id === 1) {
        //   // @ts-expect-error
        //   (c as Chain).fees = {
        //     baseFeeMultiplier: 1.1,
        //   };
        // }

        if (chainIcons[c.id]) {
          if (c.name === "Molten") {
            // @ts-expect-error
            c.iconUrl = "/img/networks/molten.svg";
          } else {
            // @ts-expect-error
            c.iconUrl = chainIcons[c.id];
          }
        } else {
          const d = allDeployments.find((x) => x.l2ChainId === c.id);
          if (d?.rollupNetworkIcon) {
            // @ts-expect-error
            c.iconUrl = d.rollupNetworkIcon;
          }
        }
        return c as unknown as Chain;
      });

    // Rainbowkit doesn't like no chains
    if (chainsWithIcons.length === 0) {
      chainsWithIcons.push(mainnet);
    }

    const transports = chainsWithIcons.reduce(
      (accum, chain) => ({
        ...accum,
        [chain.id]: fallback(
          chain.rpcUrls.default.http.map((url) => http(url))
        ),
      }),
      {}
    );

    const { wallets } = getDefaultWallets();

    if (typeof window !== "undefined" && window.ethereum?.isBinance) {
      wallets[0].wallets.unshift(binanceWallet);
    }

    if (typeof window !== "undefined" && window.phantom?.solana?.isPhantom) {
      wallets[0].wallets.unshift(phantomWallet);
    }

    if (
      isSuperbridge ||
      (allDeployments.length === 1 &&
        allDeployments[0].name === "camp-network-4xje7wy105")
    ) {
      wallets[0].wallets.push(okxWallet);
    }

    if (isTester) {
      wallets[0].wallets.push(
        toPrivyWallet({
          id: "cm6s34lv10204zstljk9fbzry",
          name: "Privy wallet",
          iconUrl: metadata.head.favicon,
        })
      );
    }

    if (isMyShell) {
      wallets[0].wallets.push(
        toPrivyWallet({
          id: "cluxd1rru00ahiqumotcqpmpp",
          name: "Privy wallet",
          iconUrl: metadata.head.favicon,
        })
      );
    }

    if (isDoma) {
      wallets[0].wallets.unshift(
        toPrivyWallet({
          id: "cm9jd3vun03ptju0knmkls1zp",
          name: "Privy wallet",
          iconUrl: metadata.head.favicon,
        })
      );
    }

    return getDefaultConfig({
      appName: metadata.head.title,
      appDescription: metadata.head.description,
      appIcon: metadata.head.favicon,
      projectId: "50c3481ab766b0e9c611c9356a42987b",
      // @ts-expect-error
      chains: chainsWithIcons,
      transports,
      ssr: true,
      multiInjectedProviderDiscovery: isEchos ? false : true,
      wallets: [...wallets, { groupName: "More", wallets: [safeWallet] }],
    });
  }, [chains, allDeployments, metadata]);
}
