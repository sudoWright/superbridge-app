import { sendGAEvent } from "@next/third-parties/google";

import { RouteProvider } from "@/codegen/model";
import { useMetadata } from "@/hooks/use-metadata";
import { useConfigState } from "@/state/config";

import { useSelectedToken } from "./tokens";
import { useFromChain, useToChain } from "./use-chain";
import { useIsWithdrawal } from "./use-withdrawing";

type FromChainSelect = {
  event: "from-chain-select";
  name: string;
};
type ToChainSelect = {
  event: "to-chain-select";
  name: string;
};
type TokenSelect = {
  event: "token-select";
  symbol: string;
  network: string;
};
type HighlightedTokenSelect = {
  event: "highlighted-token-select";
  symbol: string;
  network: string;
};
type TokenBannerClick = {
  event: "token-banner-click";
  symbol: string;
};
type Bridge = {
  event: "bridge";
  from: string;
  to: string;
  amount: number;
  token: string;
  type: string;
  transactionHash: string;
};
type OpenActivity = {
  event: "open-activity";
};
type CloseActivity = {
  event: "close-activity";
};
type ClickDeposit = {
  event: "click-deposit";
  name: string;
};
type ClickWithdraw = {
  event: "click-withdraw";
  name: string;
};
type SelectLanguage = {
  event: "select-language";
  name: string;
};
type SelectExplorer = {
  event: "select-explorer";
  name: string;
};
type SelectCurrency = {
  event: "select-currency";
  name: string;
};
type ImportCustomToken = {
  event: "import-custom-token";
  l1: string;
  l2: string;
  name: string;
  l1Address: string;
  l2Address: string;
};
type ProveWithdrawal = {
  event: "prove-withdrawal";
  network: string;
  originNetwork: string;
  withdrawalTransactionHash: string;
};
type FinalizeWithdrawal = {
  event: "finalize-withdrawal";
  network: string;
  originNetwork: string;
  withdrawalTransactionHash: string;
};
type CctpMint = {
  event: "cctp-mint";
  burnNetwork: string;
  network: string;
  burnTransactionHash: string;
};

type OnrampChainSelect = {
  event: "onramp-chain-select";
  name: string;
};
type OnrampTokenSelect = {
  event: "onramp-token-select";
  symbol: string;
  network: string;
};
type OnrampPurchase = {
  event: "onramp-purchase";
  symbol: string;
  network: string;
  amount: string;
  provider: string;
};

export const useTrackEvent = () => {
  const metadata = useMetadata().metadata;

  return (
    args:
      | FromChainSelect
      | ToChainSelect
      | TokenSelect
      | HighlightedTokenSelect
      | TokenBannerClick
      | Bridge
      | OpenActivity
      | CloseActivity
      | ClickDeposit
      | ClickWithdraw
      | SelectLanguage
      | SelectExplorer
      | SelectCurrency
      | ImportCustomToken
      | ProveWithdrawal
      | FinalizeWithdrawal
      | CctpMint
      | OnrampChainSelect
      | OnrampTokenSelect
      | OnrampPurchase
  ) => {
    if (metadata.gId) {
      sendGAEvent("event", args.event, args);
    }
    if (metadata.postHogHost && metadata.postHogKey) {
      import("posthog-js").then(({ posthog }) =>
        posthog.capture(args.event, { ...args })
      );
    }
  };
};

export const useTrackBridgeEvent = () => {
  const trackEvent = useTrackEvent();
  const withdrawing = useIsWithdrawal();
  const from = useFromChain();
  const to = useToChain();
  const token = useSelectedToken();
  const rawAmount = useConfigState.useRawAmount();

  return (provider: RouteProvider, hash: string) => {
    if (!from || !to || !token) return;

    // legacy events. everything new is just done
    // by provider
    const type = withdrawing
      ? "withdraw"
      : (
            [
              RouteProvider.ArbitrumDeposit,
              RouteProvider.OptimismDeposit,
            ] as string[]
          ).includes(provider)
        ? "deposit"
        : provider.toLowerCase();

    trackEvent({
      event: "bridge",
      from: from.name,
      to: to.name,
      amount: parseFloat(rawAmount),
      token: token.symbol,
      type,
      transactionHash: hash,
    });
  };
};
