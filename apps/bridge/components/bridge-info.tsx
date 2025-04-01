import { useTranslation } from "react-i18next";

import { ChainDto, RouteProvider } from "@/codegen/model";
import {
  IconArrowDownRightCircle,
  IconArrowUpRightCircle,
  IconTime,
  IconVia,
} from "@/components/icons";
import { NetworkIcon } from "@/components/network-icon";
import {
  RouteProviderIcon,
  RouteProviderName,
} from "@/components/route-provider-icon";
import { TokenIcon } from "@/components/token-icon";
import { useAddressProfile } from "@/hooks/profiles/use-address-profile";
import { useModal } from "@/hooks/use-modal";
import { MultiChainToken } from "@/types/token";
import { useExplorerLink } from "@/utils/transaction-link";

export const useAddressMeta = (
  chain: ChainDto | null,
  address: string | null | undefined
) => {
  const profile = useAddressProfile(chain, address);
  const link = useExplorerLink("address", address || "", chain)?.link;

  if (!address || !chain) {
    return null;
  }

  return {
    formatted:
      profile.data?.name ??
      address?.slice(0, 4) + "..." + address?.slice(address.length - 4),
    link,
  };
};

export const BridgeInfo = ({
  from,
  to,

  provider,
  transferTime,
  recipient,
  sender,
  token,
  sentAmount,
  receivedAmount,
}: {
  from: ChainDto | null;
  to: ChainDto | null;
  provider: RouteProvider | null;

  sender: string | null | undefined;
  recipient: string | null | undefined;

  transferTime: string;

  token: MultiChainToken | null;

  sentAmount: string | null;
  receivedAmount: string | null;
}) => {
  const { t } = useTranslation();
  const feeBreakdownModal = useModal("FeeBreakdown");
  const gasInfoModal = useModal("GasInfo");

  // const fees = useFeesForRoute(route);

  const fromMeta = useAddressMeta(from, sender);
  const toMeta = useAddressMeta(to, recipient);

  return (
    <div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-col divide-y divide-border rounded-xl border py-0.5 text-xs">
          {/* Send */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NetworkIcon chain={from} className="h-4 w-4 rounded-xs" />
                <span>{t("transaction.fromChain", { from: from?.name })}</span>
              </div>
            </div>
            <div className="flex gap-1.5 items-center justify-between ">
              {sentAmount} {token?.[from?.id ?? 0]?.symbol}
              <TokenIcon
                token={token?.[from?.id ?? 0]}
                className="h-4 w-4 !text-[8px]"
              />
            </div>
          </div>

          {/* Receive */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NetworkIcon chain={to} className="h-4 w-4 rounded-xs" />
                <span>{t("transaction.toChain", { to: to?.name })}</span>
              </div>
            </div>
            <div className="flex gap-1.5 items-center justify-between ">
              {receivedAmount} {token?.[to?.id ?? 0]?.symbol}
              <TokenIcon
                token={token?.[to?.id ?? 0]}
                className="h-4 w-4 !text-[8px]"
              />
            </div>
          </div>

          {/* Via */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconVia className="w-4 h-auto fill-foreground" />
                <span>{t("transaction.via")}</span>
              </div>
            </div>
            <div className="flex gap-1.5 items-center justify-between ">
              <RouteProviderName
                provider={provider}
                token={token}
                fromChainId={from?.id ?? 0}
                toChainId={to?.id ?? 0}
              />
              <RouteProviderIcon
                provider={provider}
                fromChainId={from?.id ?? 0}
                toChainId={to?.id ?? 0}
                className="h-4 w-4 rounded-xs"
                token={token}
              />
            </div>
          </div>

          {/* Sender */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconArrowDownRightCircle className="w-4 h-auto fill-foreground" />
                <span>{t("transaction.fromAddress")}</span>
              </div>
            </div>
            <a target="_blank" href={fromMeta?.link ?? ""}>
              {fromMeta?.formatted}
            </a>
          </div>

          {/* Recipient */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconArrowUpRightCircle className="w-4 h-auto fill-foreground" />
                <span>{t("transaction.toAddress")}</span>
              </div>
            </div>
            <a target="_blank" href={toMeta?.link ?? ""}>
              {toMeta?.formatted}
            </a>
          </div>

          {/* Row 2 */}
          <div className="flex items-start gap-4 py-3 px-3.5 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconTime className="w-4 h-auto fill-foreground" />
                <span>{t("transaction.transferTime")}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span>{transferTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
