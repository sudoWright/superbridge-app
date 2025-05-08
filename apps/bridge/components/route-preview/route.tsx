import clsx from "clsx";
import { useTranslation } from "react-i18next";

import { ChainDto, RouteProvider, RouteQuoteDto } from "@/codegen/model";
import { useBridgeGasEstimateForRoute } from "@/hooks/bridge/use-bridge-gas-estimate";
import {
  useDeduplicatedFeeTokens,
  useFeesForRoute,
  useTotalFiatValue,
  useTotalTokenValue,
} from "@/hooks/fees/use-fees";
import { useNetworkFeeForGasLimit } from "@/hooks/gas/use-network-fee";
import {
  useDestinationToken,
  useMultichainToken,
  useSelectedToken,
} from "@/hooks/tokens/use-token";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useChains } from "@/hooks/use-chains";
import { useModal } from "@/hooks/use-modal";
import { useReceiveAmountForRoute } from "@/hooks/use-receive-amount";
import { useApproxTotalBridgeTimeTextForRoute } from "@/hooks/use-transfer-time";
import { isRouteTransactionStep } from "@/utils/guards";

import { IconCaretDown, IconSimpleGas, IconTime } from "../icons";
import { NetworkIcon } from "../network-icon";
import { RouteProviderIcon, RouteProviderName } from "../route-provider-icon";
import { TokenIcon } from "../token-icon";
import { Skeleton } from "../ui/skeleton";

const GasFeePill = ({
  networkFee,
  chain,
  showChainIcon,
  txStepCount,
}: {
  chain: ChainDto | undefined;
  networkFee: ReturnType<typeof useNetworkFeeForGasLimit>;
  showChainIcon?: boolean;
  txStepCount?: number;
}) => {
  return (
    <div
      className={clsx(
        "shrink-0 flex gap-1 items-center bg-muted px-2.5 py-1 h-7 rounded-full"
      )}
    >
      <div className="flex items-center">
        {showChainIcon && (
          <NetworkIcon
            chain={chain}
            className="h-4 w-4 rounded-full -ml-1 -mr-0.5"
          />
        )}
        <IconSimpleGas className="h-3.5 w-3.5 relative z-10 fill-muted-foreground group-hover:fill-foreground" />
      </div>
      {networkFee.data?.fiat?.formatted ? (
        <span className="text-xs leading-none text-muted-foreground group-hover:text-foreground">
          {networkFee.data?.fiat?.formatted}
        </span>
      ) : networkFee.data?.token.formatted ? (
        <span className="text-xs leading-none text-muted-foreground group-hover:text-foreground">
          {networkFee.data?.token.formatted}
        </span>
      ) : (
        <Skeleton className="h-3 w-[60px] bg-muted-foreground" />
      )}
      {!!txStepCount && txStepCount > 1 && (
        <span className="rounded-full text-[9px] leading-none bg-primary text-primary-foreground py-1 px-1.5 -mr-1">
          {txStepCount} × txns
        </span>
      )}
    </div>
  );
};

const GasFees = ({
  provider,
  quote,
  allowDetailClicks,
}: {
  provider: RouteProvider;
  quote: RouteQuoteDto;
  allowDetailClicks?: boolean;
}) => {
  const to = useToChain();
  const gasInfoModal = useModal("GasInfo");
  const chains = useChains();

  const gasEstimate = useBridgeGasEstimateForRoute({
    id: provider,
    result: quote,
  });

  const txSteps = quote.steps.filter((step) => isRouteTransactionStep(step));

  const initiatingChainNetworkFees = useNetworkFeeForGasLimit(
    txSteps[0].chainId ? parseInt(txSteps[0].chainId) : undefined,
    gasEstimate.data
  );

  const receivingChainNetworkFees = useNetworkFeeForGasLimit(
    txSteps[txSteps.length - 1]
      ? parseInt(txSteps[txSteps.length - 1].chainId)
      : undefined,
    txSteps.slice(1).reduce((accum, step) => accum + step.estimatedGasLimit, 0)
  );

  const txStepCount = txSteps.length;
  const receivingTxStepCount = txSteps
    .slice(1)
    .filter((step) => step.chainId === to?.id.toString()).length;

  return (
    <div
      className={clsx(
        "flex gap-0.5 items-start justify-end flex-wrap",
        allowDetailClicks && "cursor-pointer group",
        "text-xs leading-none text-muted-foreground group-hover:text-foreground"
      )}
      onClick={() => (allowDetailClicks ? gasInfoModal.open() : null)}
    >
      {txStepCount === 1 ? (
        <GasFeePill
          networkFee={initiatingChainNetworkFees}
          chain={chains.find((c) => c.id.toString() === txSteps[0]?.chainId)}
        />
      ) : (
        <>
          <GasFeePill
            networkFee={initiatingChainNetworkFees}
            chain={chains.find((c) => c.id.toString() === txSteps[0]?.chainId)}
            showChainIcon
          />
          <div className="shrink-0 flex items-center px-2 py-1.5 h-7 leading-none bg-muted rounded-full text-xs">
            <span>+</span>
          </div>
          <GasFeePill
            networkFee={receivingChainNetworkFees}
            chain={chains.find(
              (c) => c.id.toString() === txSteps[txSteps.length - 1]?.chainId
            )}
            showChainIcon
            txStepCount={receivingTxStepCount}
          />
        </>
      )}
    </div>
  );
};

const FeePill = ({
  children,
  className,
}: {
  children: any;
  className?: string;
}) => {
  return (
    <div
      className={clsx(
        "shrink-0 flex items-center bg-muted text-xs leading-none text-muted-foreground py-1.5 px-2.5 h-7 rounded-full gap-1 leading-none",
        className
      )}
    >
      {children}
    </div>
  );
};

const Fees = ({
  provider,
  quote,
  allowDetailClicks,
}: {
  provider: RouteProvider;
  quote: RouteQuoteDto;
  allowDetailClicks?: boolean;
}) => {
  const { t } = useTranslation();
  const feeBreakdownModal = useModal("FeeBreakdown");
  const from = useFromChain();

  const fees = useFeesForRoute({
    isLoading: false,
    data: { id: provider, result: quote },
  });

  const totalFiat = useTotalFiatValue(fees.data);
  const totalToken = useTotalTokenValue(fees.data, from);
  const feeTokens = useDeduplicatedFeeTokens(fees.data);

  return (
    <div
      className={clsx(
        "flex gap-0.5 items-start justify-start flex-wrap",
        allowDetailClicks && fees.data.length !== 0 && "cursor-pointer group",
        "text-xs leading-none text-muted-foreground group-hover:text-foreground"
      )}
      onClick={() =>
        allowDetailClicks && fees.data.length ? feeBreakdownModal.open() : null
      }
    >
      {fees.data.length === 0 ? (
        <FeePill>No extra fees</FeePill>
      ) : !!totalFiat ? (
        <FeePill className="group-hover:text-foreground">
          {feeTokens.map(({ token }) => (
            <TokenIcon
              key={`${token.chainId}-${token.address}`}
              token={token}
              className="h-4 w-4 rounded-full -ml-1"
            />
          ))}
          {totalFiat.formatted} {t("general.fee")}
        </FeePill>
      ) : !!totalToken ? (
        <FeePill className="group-hover:text-foreground">
          {feeTokens.map(({ token }) => (
            <TokenIcon
              key={`${token.chainId}-${token.address}`}
              token={token}
              className="h-4 w-4 rounded-full -ml-1"
            />
          ))}
          {totalToken.formatted} {t("general.fee")}
        </FeePill>
      ) : (
        <>
          {feeTokens.map(({ token, tokenTotal, fiatTotal }, index) => (
            <>
              <FeePill className="group-hover:text-foreground">
                <TokenIcon
                  token={token}
                  className="h-4 w-4 rounded-full -ml-1"
                />
                <span>{fiatTotal?.formatted || tokenTotal.formatted}</span>
                {t("general.fee")}
              </FeePill>

              {index < feeTokens.length - 1 && (
                <FeePill
                  className="group-hover:text-foreground"
                  key={`divider-${index}`}
                >
                  +
                </FeePill>
              )}
            </>
          ))}
        </>
      )}
    </div>
  );
};

export const Route = ({
  provider,
  quote,
  onRoutesClick,
  allowDetailClicks,
}: {
  provider: RouteProvider;
  quote: RouteQuoteDto;
  onRoutesClick?: () => void;
  allowDetailClicks?: boolean;
}) => {
  const selectedToken = useSelectedToken();
  const token = useDestinationToken();
  const multichainToken = useMultichainToken();
  const to = useToChain();

  const receive = useReceiveAmountForRoute({
    id: provider,
    result: quote,
  });

  const time = useApproxTotalBridgeTimeTextForRoute({
    isLoading: false,
    data: { id: provider, result: quote },
  });

  return (
    <div className="border border-muted rounded-2xl">
      <div className="flex flex-col">
        <div className="flex justify-between items-center gap-1 p-4 pb-0">
          {allowDetailClicks && onRoutesClick ? (
            <button
              className="flex gap-1 items-center rounded-full bg-muted pl-1.5 pr-2.5 py-1.5 hover:scale-105 transition-all"
              onClick={onRoutesClick}
            >
              <div className="flex gap-1 items-center text-foreground text-xs font-body leading-none">
                <RouteProviderIcon
                  provider={provider}
                  fromChainId={selectedToken?.chainId ?? 0}
                  toChainId={token?.chainId ?? 0}
                  className="rounded-full bg-muted"
                  token={multichainToken}
                />
                <span>
                  <RouteProviderName
                    provider={provider}
                    fromChainId={selectedToken?.chainId ?? 0}
                    toChainId={token?.chainId ?? 0}
                    token={multichainToken}
                  />
                </span>
              </div>

              <IconCaretDown className="w-3 w-3 fill-foreground" />
            </button>
          ) : (
            <div className="flex gap-1.5 items-center rounded-full bg-muted pl-1.5 pr-2.5 py-1.5">
              <div className="flex gap-1 items-center text-foreground text-xs font-body leading-none">
                <RouteProviderIcon
                  provider={provider}
                  fromChainId={selectedToken?.chainId ?? 0}
                  toChainId={token?.chainId ?? 0}
                  className="rounded-full bg-muted"
                  token={multichainToken}
                />
                <span>
                  <RouteProviderName
                    provider={provider}
                    fromChainId={selectedToken?.chainId ?? 0}
                    toChainId={token?.chainId ?? 0}
                    token={multichainToken}
                  />
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-1 items-center ml-auto bg-muted pl-2.5 pr-1.5 py-1.5 rounded-full">
            <span className="text-xs text-right leading-none text-foreground">
              {time.data}
            </span>
            <IconTime className="h-4 w-4 fill-muted-foreground" />{" "}
          </div>
        </div>

        <div className="flex items-center gap-3 p-4">
          <div className="relative">
            <TokenIcon token={token} className="h-10 w-10" />
            <NetworkIcon
              chain={to}
              className="w-4 w-4 rounded-2xs absolute bottom-0 -right-1"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-2xl leading-none">
              {receive.data?.token.formatted}
            </span>
            {receive.data?.fiat && (
              <span className="text-xs leading-none text-muted-foreground">
                {receive.data.fiat.formatted}
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-between border-t border-muted p-4 w-full">
          <Fees
            provider={provider}
            quote={quote}
            allowDetailClicks={allowDetailClicks}
          />

          <GasFees
            provider={provider}
            quote={quote}
            allowDetailClicks={allowDetailClicks}
          />
        </div>
      </div>
    </div>
  );
};
