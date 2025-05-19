import Link from "next/link";
import { useTranslation } from "react-i18next";
import { isPresent } from "ts-is-present";
import { match } from "ts-pattern";

import { RouteProvider } from "@/codegen/model";
import { BridgeInfo } from "@/components/bridge-info";
import {
  IconArrowUpRight,
  IconEscapeHatch,
  IconHelp,
} from "@/components/icons";
import { RouteProviderName } from "@/components/route-provider-icon";
import { TokenIcon } from "@/components/token-icon";
import { LineItem } from "@/components/transaction-line-item";
import { Button } from "@/components/ui/button";
import {
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLatestSubmittedTx } from "@/hooks/activity/use-latest-submitted-tx";
import { useTxProviderExplorerLink } from "@/hooks/activity/use-tx-provider-explorer-link";
import { useNeedsExplicitApprove } from "@/hooks/approvals/use-needs-explicit-approve";
import { useNeedsExplicitGasTokenApprove } from "@/hooks/approvals/use-needs-explicit-gas-token-approve";
import { useBridgeGasEstimate } from "@/hooks/bridge/use-bridge-gas-estimate";
import { useInitiateBridge } from "@/hooks/bridge/use-initiate-bridge";
import { useHelpCenterLinkByProvider } from "@/hooks/help/use-help-center-link";
import { useProviderName } from "@/hooks/providers/use-provider-name";
import { useRecipient, useSender } from "@/hooks/recipient/use-recipient";
import { useSelectedBridgeRoute } from "@/hooks/routes/use-selected-bridge-route";
import { useMultichainToken, useSelectedToken } from "@/hooks/tokens/use-token";
import { useBuildPendingTx } from "@/hooks/use-build-pending-tx";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useProgressRows } from "@/hooks/use-progress-rows";
import {
  isTransactionStep,
  isWaitStep,
} from "@/hooks/use-progress-rows/common";
import { useReceiveAmount } from "@/hooks/use-receive-amount";
import { useApproxTotalBridgeTimeText } from "@/hooks/use-transfer-time";
import { useWeiAmount } from "@/hooks/use-wei-amount";
import { useIsOptimismForcedWithdrawal } from "@/hooks/use-withdrawing";
import { useBridgeState } from "@/state/bridge";
import { useConfigState } from "@/state/config";
import { newMockConfirmedTx } from "@/types/transaction";
import { isRouteQuote, isRouteWaitStep } from "@/utils/guards";
import { lzDurationOverride } from "@/utils/lz-duration-override";

import { ApproveButton } from "./approve-button";
import { ApproveGasTokenButton } from "./approve-gas-token-button";
import { useApproved } from "./hooks/use-approved";
import { useApprovedGasToken } from "./hooks/use-approved-gas-token";
import { useNeedsGasTokenApprove } from "./hooks/use-needs-gas-token-approve";

const usePreSubmissionProgressRows = () => {
  const { t } = useTranslation();

  const buildPendingTx = useBuildPendingTx();

  const bridgeGasEstimate = useBridgeGasEstimate();

  const fromToken = useSelectedToken();

  const from = useFromChain();
  const to = useToChain();
  const weiAmount = useWeiAmount();
  const receive = useReceiveAmount();
  const route = useSelectedBridgeRoute();

  const onInitiateBridge = useInitiateBridge();

  const needsExplicitApprove = useNeedsExplicitApprove();
  const needsExplicitGasTokenApprove = useNeedsExplicitGasTokenApprove();
  const approved = useApproved();
  const approvedGasToken = useApprovedGasToken();
  const waitingForSignature = useBridgeState.useWaitingForBridgeSignature();

  const duration =
    route.data?.id === RouteProvider.Lz
      ? lzDurationOverride(from, to, fromToken)
      : route.data?.result && isRouteQuote(route.data.result)
        ? route.data.result.steps
            .filter((s) => isRouteWaitStep(s))
            .reduce((accum, s) => s.duration + accum, 0)
        : 0;

  const rows = useProgressRows(
    buildPendingTx(
      newMockConfirmedTx() /* overridde */,
      weiAmount,
      BigInt(receive.data?.token.raw ?? "0"),
      route.data?.id,
      duration
    )
  );

  const initiateButton = match({
    needsExplicitApprove,
    approved,
    needsExplicitGasTokenApprove,
    approvedGasToken,
    waitingForSignature,
    routeLoading: route.isLoading,
  })
    .with({ waitingForSignature: true }, () => ({
      onSubmit: () => {},
      buttonText: t("bridging"),
      disabled: true,
    }))
    .with(
      { needsExplicitApprove: true, approved: false },
      { needsExplicitGasTokenApprove: true, approvedGasToken: false },
      () => ({
        onSubmit: () => {},
        buttonText: t("buttons.start"),
        disabled: true,
      })
    )
    .otherwise(() => ({
      onSubmit: onInitiateBridge,
      buttonText: t("buttons.start"),
      disabled: route.isLoading,
    }));

  if (rows && isTransactionStep(rows[0])) {
    rows[0].ButtonComponent = function InitiateButton() {
      return (
        <Button
          onClick={initiateButton.onSubmit}
          disabled={initiateButton.disabled}
          size={"sm"}
        >
          {initiateButton.buttonText}
        </Button>
      );
    };
    rows[0].gasLimit = bridgeGasEstimate.data || undefined;
    rows[0].confirmation = undefined; /* override */
  }

  return rows;
};

export const ConfirmationModalStartTab = () => {
  const { t } = useTranslation();

  const token = useMultichainToken();
  const selectedToken = useSelectedToken();
  const rawAmount = useConfigState.useRawAmount();

  const bridgeSubmitted = useBridgeState.useBridgeSubmitted();
  const transferTime = useApproxTotalBridgeTimeText();

  const from = useFromChain();
  const to = useToChain();
  const sender = useSender();
  const receive = useReceiveAmount();
  const route = useSelectedBridgeRoute();
  const isOptimismForcedWithdrawal = useIsOptimismForcedWithdrawal();

  const recipient = useRecipient();

  const lastSubmittedTx = useLatestSubmittedTx();
  const submittedLineItems = useProgressRows(lastSubmittedTx) || [];
  const providerExplorerLink = useTxProviderExplorerLink(lastSubmittedTx);
  // omit token here because we want to show LayerZero explorer rather than Stargate explorer
  const providerName = useProviderName(route.data?.id ?? null, null, null);

  const preSubmissionProgressRows = usePreSubmissionProgressRows();

  const lineItems = bridgeSubmitted
    ? submittedLineItems
    : preSubmissionProgressRows;

  const helpCenterLink = useHelpCenterLinkByProvider(route.data?.id ?? null);
  return (
    <Tabs defaultValue="steps" className="flex h-full flex-col">
      <DialogHeader className="flex items-center gap-3 pt-6 pb-4">
        <TokenIcon token={token?.[from?.id ?? 0]} className="h-12 w-12" />
        <DialogTitle className="flex flex-col gap-1.5 text-3xl text-center leading-none">
          Bridge {rawAmount} {token?.[from?.id ?? 0]?.symbol} <br />
          <div className="flex gap-1 justify-center items-center">
            {isOptimismForcedWithdrawal && (
              <div className="flex items-center gap-1">
                <IconEscapeHatch className="w-6 h-6 shrink-0" />
                <span className="text-xs text-muted-foreground leading-none">
                  Escape hatch
                </span>
              </div>
            )}
            {!isOptimismForcedWithdrawal && (
              <span className="text-xs text-muted-foreground leading-none">
                Via{" "}
                <RouteProviderName
                  provider={route.data?.id ?? null}
                  token={token}
                  fromChainId={from?.id ?? 0}
                  toChainId={to?.id ?? 0}
                />
              </span>
            )}
          </div>
        </DialogTitle>
      </DialogHeader>
      <div className="mx-auto">
        <TabsList>
          <TabsTrigger className="text-xs" value="steps">
            {t("transaction.steps")}
          </TabsTrigger>
          <TabsTrigger className="text-xs" value="info">
            {t("transaction.bridgeInfo")}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="steps">
        <div className="flex flex-col p-5 pt-2 gap-1">
          <ApproveGasTokenButton />
          <ApproveButton />

          {lineItems
            ?.filter(isPresent)
            .map((step) => (
              <LineItem
                key={isWaitStep(step) ? step.duration.toString() : step.label}
                step={step}
                tx={bridgeSubmitted ? lastSubmittedTx : undefined}
              />
            ))}
        </div>
      </TabsContent>

      <TabsContent value="info">
        <div className="p-5 pt-2">
          <BridgeInfo
            from={from}
            to={to}
            sentAmount={rawAmount}
            receivedAmount={receive.data?.token.amount.toString() ?? null}
            token={token}
            provider={route.data?.id ?? null}
            sender={sender}
            recipient={recipient}
            transferTime={transferTime.data ?? ""}
          />
        </div>
      </TabsContent>

      <DialogFooter className="flex gap-2 items-center pt-2">
        {!!bridgeSubmitted && !!providerExplorerLink && (
          <Button asChild size={"xs"} variant={"outline"}>
            <Link
              href={providerExplorerLink}
              target="_blank"
              // className="text-xs font-button text-center hover:underline flex gap-1 items-center"
            >
              <span>View on {providerName} explorer</span>
              <IconArrowUpRight className="w-2.5 h-2.5 ml-1.5 fill-foreground group-hover:fill-foreground" />
            </Link>
          </Button>
        )}

        {!bridgeSubmitted && !!helpCenterLink && (
          <Button asChild size={"xs"} variant={"outline"}>
            <Link
              href={helpCenterLink}
              target="_blank"
              // className="text-xs font-button text-center hover:underline"
            >
              {t("general.needHelp")}
              <IconHelp className="w-2.5 h-2.5 ml-1.5 fill-foreground group-hover:fill-foreground" />
            </Link>
          </Button>
        )}
      </DialogFooter>
    </Tabs>
  );
};
