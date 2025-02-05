import { useTranslation } from "react-i18next";

import { useRecipient } from "@/hooks/recipient/use-recipient";
import { useToChain } from "@/hooks/use-chain";
import { useIsWidget } from "@/hooks/use-is-widget";
import { useConfigState } from "@/state/config";

import { FromTo } from "./FromTo";
import { AnimateChangeInHeight } from "./animate-height";
import { BridgeButton } from "./bridge-button";
import { FiatOnramp } from "./fiat-onramp/fiat-onramp";
import { IconSB } from "./icons";
import { RoutePreview } from "./route-preview";
import { TokenInput } from "./token-input";

export const BridgeBody = () => {
  const { t } = useTranslation();
  const isWidget = useIsWidget();
  const fiatOnramp = useConfigState.useFiatOnramp();
  const recipient = useRecipient();
  const to = useToChain();

  if (fiatOnramp) {
    return <FiatOnramp />;
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <div className="flex flex-col gap-1.5">
        <FromTo />
        <TokenInput />
      </div>

      <AnimateChangeInHeight>
        <RoutePreview key={"route-preview"} />
      </AnimateChangeInHeight>

      <BridgeButton />

      {isWidget && (
        <div className="flex items-center justify-center p-3 h-auto w-full absolute bottom-0 left-0">
          <a
            href="https://superbridge.app/rollies"
            target="_blank"
            className="flex items-center justify-center gap-1 rounded-full bg-muted pl-1.5 pr-2.5 py-0.5 hover:scale-105 transition-all"
          >
            <IconSB className="w-5 h-auto" />
            <span className="text-[10px] leading-none">
              {t("poweredBy", { name: "Superbridge" })}
            </span>
          </a>
        </div>
      )}
    </div>
  );
};
