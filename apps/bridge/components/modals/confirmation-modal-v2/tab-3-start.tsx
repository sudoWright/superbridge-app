import Link from "next/link";
import { useTranslation } from "react-i18next";
import { isPresent } from "ts-is-present";
import { match } from "ts-pattern";
import { formatUnits } from "viem";
import { useAccount } from "wagmi";

import { RouteProvider, RouteStepType } from "@/codegen/model";
import { BridgeInfo } from "@/components/bridge-info";
import {
  IconArrowUpRight,
  IconCheck,
  IconCheckCircle,
  IconEscapeHatch,
  IconHelp,
  IconSpinner,
} from "@/components/icons";
import { RouteProviderName } from "@/components/route-provider-icon";
import { TokenIcon } from "@/components/token-icon";
import { ClaimButton, ProveButton } from "@/components/transaction-buttons";
import { LineItem, useTimer } from "@/components/transaction-line-item";
import { Button } from "@/components/ui/button";
import {
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLatestSubmittedTx } from "@/hooks/activity/use-tx-by-hash";
import { useTxProviderExplorerLink } from "@/hooks/activity/use-tx-provider-explorer-link";
import { useAllowance } from "@/hooks/approvals/use-allowance";
import { useAllowanceGasToken } from "@/hooks/approvals/use-allowance-gas-token";
import { useApprovalAddress } from "@/hooks/approvals/use-approval-address";
import { useApprove } from "@/hooks/approvals/use-approve";
import { useApproveGasEstimate } from "@/hooks/approvals/use-approve-gas-estimate";
import { useApproveGasToken } from "@/hooks/approvals/use-approve-gas-token";
import { useApproveGasTokenGasEstimate } from "@/hooks/approvals/use-approve-gas-token-gas-estimate";
import { useBridgeGasEstimate } from "@/hooks/bridge/use-bridge-gas-estimate";
import { useInitiateBridge } from "@/hooks/bridge/use-initiate-bridge";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useHelpCenterLinkByProvider } from "@/hooks/help/use-help-center-link";
import { useProviderName } from "@/hooks/providers/use-provider-name";
import { useRecipient, useSender } from "@/hooks/recipient/use-recipient";
import { useSelectedBridgeRoute } from "@/hooks/routes/use-selected-bridge-route";
import { useMultichainToken, useSelectedToken } from "@/hooks/tokens/use-token";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useInitiatingChain } from "@/hooks/use-initiating-chain-id";
import { useProgressRows } from "@/hooks/use-progress-rows";
import {
  ActivityStep,
  TransactionStep,
  WaitStepNotStarted,
  isWaitStep,
} from "@/hooks/use-progress-rows/common";
import { useReceiveAmount } from "@/hooks/use-receive-amount";
import { useRequiredCustomGasTokenBalance } from "@/hooks/use-required-custom-gas-token-balance";
import { useSwitchChain } from "@/hooks/use-switch-chain";
import { useApproxTotalBridgeTimeText } from "@/hooks/use-transfer-time";
import { useWeiAmount } from "@/hooks/use-wei-amount";
import {
  useIsArbitrumDeposit,
  useIsOptimismForcedWithdrawal,
  useIsWithdrawal,
} from "@/hooks/use-withdrawing";
import { useBridgeState } from "@/state/bridge";
import { useConfigState } from "@/state/config";
import {
  isRouteForcedWithdrawalStep,
  isRouteQuote,
  isRouteReceiveStep,
  isRouteTransactionStep,
  isRouteWaitStep,
} from "@/utils/guards";
import { lzDurationOverride } from "@/utils/lz-duration-override";

const useNeedsApprove = () => {
  const approvalAddress = useApprovalAddress();
  return !!approvalAddress;
};

const useApproved = () => {
  const allowance = useAllowance();
  const submittedHash = useBridgeState.useBridgeTransactionHash();
  const weiAmount = useWeiAmount();

  if (submittedHash) {
    return true;
  }

  return typeof allowance.data !== "undefined" && allowance.data >= weiAmount;
};

const useApprovedGasToken = () => {
  const submittedHash = useBridgeState.useBridgeTransactionHash();
  const gasTokenAllowance = useAllowanceGasToken();
  const requiredCustomGasTokenBalance = useRequiredCustomGasTokenBalance();

  if (submittedHash) {
    return true;
  }

  if (
    typeof gasTokenAllowance.data === "undefined" ||
    !requiredCustomGasTokenBalance
  ) {
    return false;
  }

  return gasTokenAllowance.data >= requiredCustomGasTokenBalance;
};

const useNeedsGasTokenApprove = () => {
  const isArbitrumDeposit = useIsArbitrumDeposit();
  const deployment = useDeployment();

  return isArbitrumDeposit && !!deployment?.arbitrumNativeToken;
};

const usePreSubmissionProgressRows = () => {
  const { t } = useTranslation();

  const bridgeGasEstimate = useBridgeGasEstimate();

  const fromToken = useSelectedToken();
  const token = useMultichainToken();
  const withdrawing = useIsWithdrawal();
  const initiatingChain = useInitiatingChain();
  const isOptimismForcedWithdrawal = useIsOptimismForcedWithdrawal();

  const from = useFromChain();
  const to = useToChain();
  const weiAmount = useWeiAmount();
  const receive = useReceiveAmount();
  const route = useSelectedBridgeRoute();

  const onInitiateBridge = useInitiateBridge();

  const needsApprove = useNeedsApprove();
  const approved = useApproved();
  const needsGasTokenApprove = useNeedsGasTokenApprove();
  const approvedGasToken = useApprovedGasToken();
  const waitingForSignature = useBridgeState.useWaitingForBridgeSignature();

  const initiateButton = match({
    needsApprove,
    approved,
    needsGasTokenApprove,
    approvedGasToken,
    withdrawing,
    waitingForSignature,
    routeLoading: route.isLoading,
  })
    .with({ waitingForSignature: true }, () => ({
      onSubmit: () => {},
      buttonText: t("bridging"),
      disabled: true,
    }))
    .with(
      { needsApprove: true, approved: false },
      { needsGasTokenApprove: true, approvedGasToken: false },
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

  const preSubmissionLineItems: ActivityStep[] =
    route.data?.result && isRouteQuote(route.data.result)
      ? route.data.result.steps
          .map((x) => {
            const receiveAmount = {
              raw: receive.data?.token.amount.toString() ?? "0",
              formatted: receive.data?.token.formatted ?? "",
              text: receive.data?.token.formatted ?? "",
            };

            if (isRouteTransactionStep(x)) {
              const label =
                x.type === RouteStepType.Initiate && isOptimismForcedWithdrawal
                  ? t("confirmationModal.forceStartBridgeOn", {
                      from: initiatingChain?.name,
                    })
                  : x.type === RouteStepType.Initiate
                    ? t("confirmationModal.startBridgeOn", {
                        from: initiatingChain?.name,
                      })
                    : x.type === RouteStepType.Prove
                      ? t("confirmationModal.proveOn", { to: to?.name })
                      : t("confirmationModal.getAmountOn", {
                          to: to?.name,
                          formatted: receive.data?.token.formatted,
                        });
              const amount: TransactionStep["amount"] =
                x.type === RouteStepType.Initiate
                  ? {
                      raw: weiAmount.toString(),
                      formatted: formatUnits(
                        weiAmount,
                        fromToken?.decimals ?? 18
                      ),
                      text: `${formatUnits(
                        weiAmount,
                        fromToken?.decimals ?? 18
                      )} ${fromToken?.symbol}`,
                    }
                  : x.type === RouteStepType.Prove
                    ? undefined
                    : receiveAmount;

              const gasLimit =
                x.type === RouteStepType.Initiate
                  ? bridgeGasEstimate.data
                  : 500_000;

              const buttonComponent =
                x.type === RouteStepType.Initiate ? (
                  <Button
                    onClick={initiateButton.onSubmit}
                    disabled={initiateButton.disabled}
                    size={"sm"}
                  >
                    {initiateButton.buttonText}
                  </Button>
                ) : x.type === RouteStepType.Prove ? (
                  <ProveButton onClick={() => {}} disabled />
                ) : x.type === RouteStepType.Finalize ? (
                  <ClaimButton onClick={() => {}} disabled />
                ) : undefined;

              const a: TransactionStep = {
                label,
                gasLimit: gasLimit || 500_000,
                chain: x.chainId === from?.id.toString() ? from! : to!,
                buttonComponent,
                hash: undefined,
                pendingHash: undefined,
                token: x.type === RouteStepType.Prove ? null : token,
                amount,
              };
              return a;
            }

            if (isRouteWaitStep(x)) {
              const step: WaitStepNotStarted = {
                duration:
                  route.data?.id === RouteProvider.Lz
                    ? lzDurationOverride(from, to, fromToken)
                    : x.duration,
              };
              return step;
            }

            if (isRouteReceiveStep(x)) {
              const step: TransactionStep = {
                label: t("confirmationModal.getAmountOn", {
                  to: to?.name,
                  formatted: receive.data?.token.formatted,
                }),
                chain: to!,
                hash: undefined,
                pendingHash: undefined,
                token,
                amount: receiveAmount,
              };
              return step;
            }

            if (isRouteForcedWithdrawalStep(x)) {
              const step: TransactionStep = {
                label: `Bridge initiated on ${from?.name}`,
                chain: from!,
                hash: undefined,
                pendingHash: undefined,
                token,
                amount: receiveAmount,
              };
              return step;
            }
          })
          .filter(isPresent)
      : [];

  return preSubmissionLineItems;
};

const ApproveButton = () => {
  const approve = useApprove();
  const { t } = useTranslation();
  const approveGasEstimate = useApproveGasEstimate();
  const fromToken = useSelectedToken();
  const from = useFromChain();
  const to = useToChain();
  const account = useAccount();
  const switchChain = useSwitchChain();
  const approved = useApproved();
  const needsApprove = useNeedsApprove();
  const isOptimismForcedWithdrawal = useIsOptimismForcedWithdrawal();
  const chain = isOptimismForcedWithdrawal ? to : from;
  const approveTransactionHash = useBridgeState.useApproveTransactionHash();

  const waitingForApproveSignature =
    useBridgeState.useWaitingForApproveSignature();
  const approveTimestamp = useBridgeState.useApproveTransactionHashTimestamp();

  const remainingDuration = useTimer(
    approveTimestamp,
    isOptimismForcedWithdrawal ? 1000 * 60 * 5 : undefined
  );

  if (!needsApprove || !chain) {
    return null;
  }

  const { onSubmit, buttonText, disabled } = match({
    approved,
    waitingForApproveSignature,
  })
    .with({ approved: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.approved"),
      disabled: true,
    }))
    .with({ waitingForApproveSignature: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.approving"),
      disabled: true,
    }))
    .with({ approved: false }, () => {
      if (account.chainId !== chain?.id) {
        return {
          onSubmit: () => switchChain(chain!),
          buttonText: t("switchToApprove"),
          disabled: false,
        };
      }
      return {
        onSubmit: approve,
        buttonText: t("buttons.approve"),
        disabled: false,
      };
    })

    .exhaustive();

  const isWaitingForForceApprove =
    isOptimismForcedWithdrawal && !!approveTimestamp;

  return (
    <>
      <LineItem
        step={{
          label: isOptimismForcedWithdrawal
            ? `Force approve ${fromToken?.symbol}`
            : t("confirmationModal.approve", {
                symbol: fromToken?.symbol,
              }),
          chain,
          gasLimit:
            approved || isWaitingForForceApprove
              ? undefined
              : approveGasEstimate || undefined,
          buttonComponent: approved ? (
            <IconCheckCircle className="w-6 h-6 fill-primary" />
          ) : isWaitingForForceApprove ? (
            <div className="flex items-center gap-2">
              {!!remainingDuration && (
                <span className="text-xs text-muted-foreground">
                  ~{remainingDuration} to go
                </span>
              )}
              <IconSpinner className="h-6 w-6 p-0.5 text-foreground fill-foreground" />
            </div>
          ) : (
            <Button onClick={onSubmit} disabled={disabled} size="sm">
              {buttonText}
              {approved && (
                <IconCheck className="w-3 h-3 fill-primary-foreground" />
              )}
            </Button>
          ),
          pendingHash: (() => {
            if (approved) return undefined;
            if (isOptimismForcedWithdrawal) return undefined;
            return approveTransactionHash || undefined;
          })(),
          hash:
            approved && approveTransactionHash
              ? approveTransactionHash
              : undefined,
        }}
      />
    </>
  );
};

export const ApproveGasTokenButton = () => {
  const { t } = useTranslation();
  const approveGasTokenGasEstimate = useApproveGasTokenGasEstimate();
  const fromToken = useSelectedToken();
  const from = useFromChain();
  const account = useAccount();
  const approveGasToken = useApproveGasToken();
  const switchChain = useSwitchChain();
  const approved = useApprovedGasToken();
  const needsApprove = useNeedsGasTokenApprove();

  const waitingForSignature =
    useBridgeState.useWaitingForApproveGasTokenSignature();
  const hash = useBridgeState.useApproveGasTokenTransactionHash();

  if (!needsApprove || !from) {
    return null;
  }

  const { onSubmit, buttonText, disabled } = match({
    approved,
    waitingForSignature,
  })
    .with({ approved: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.approved"),
      disabled: true,
    }))
    .with({ waitingForSignature: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.approving"),
      disabled: true,
    }))
    .with({ approved: false }, () => {
      if (account.chainId !== from?.id) {
        return {
          onSubmit: () => switchChain(from),
          buttonText: t("switchToApprove"),
          disabled: false,
        };
      }

      return {
        onSubmit: approveGasToken,
        buttonText: t("buttons.approve"),
        disabled: false,
      };
    })

    .exhaustive();

  return (
    <LineItem
      step={{
        label: t("confirmationModal.approveGasToken", {
          symbol: fromToken?.symbol,
        }),
        chain: from,
        gasLimit: approved
          ? undefined
          : approveGasTokenGasEstimate || undefined,
        buttonComponent: approved ? (
          <IconCheckCircle className="w-6 h-6 fill-primary" />
        ) : (
          <Button onClick={onSubmit} disabled={disabled} size="sm">
            {buttonText}
            {approved && (
              <IconCheck className="w-3 h-3 fill-primary-foreground" />
            )}
          </Button>
        ),
        pendingHash: approved ? undefined : hash || undefined,
        hash: approved && hash ? hash : undefined,
      }}
    />
  );
};

export const ConfirmationModalStartTab = () => {
  const { t } = useTranslation();

  const token = useMultichainToken();
  const selectedToken = useSelectedToken();
  const rawAmount = useConfigState.useRawAmount();

  const submittedHash = useBridgeState.useBridgeTransactionHash();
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

  const lineItems = submittedHash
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

          {lineItems.filter(isPresent).map((step) => (
            <LineItem
              key={isWaitStep(step) ? step.duration.toString() : step.label}
              step={step}
              tx={submittedHash ? lastSubmittedTx : undefined}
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
        {!!submittedHash && !!providerExplorerLink && (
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

        {!submittedHash && !!helpCenterLink && (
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
