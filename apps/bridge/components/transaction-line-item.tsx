import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { RouteProvider } from "@/codegen/model";
import {
  IconArrowUpRight,
  IconCheckCircle,
  IconCloseCircle,
  IconReturnCircle,
  IconSimpleGas,
  IconSpinner,
  IconTime,
} from "@/components/icons";
import { NetworkIcon } from "@/components/network-icon";
import { useNetworkFeeForGasLimit } from "@/hooks/gas/use-network-fee";
import {
  ActivityStep,
  TransactionStep,
  WaitStep,
  isWaitStep,
  isWaitStepDone,
  isWaitStepInProgress,
} from "@/hooks/use-progress-rows/common";
import { Transaction } from "@/types/transaction";
import { formatDuration, formatDurationToNow } from "@/utils/get-period";
import {
  isAcrossBridge,
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isFailedCall,
  isNotSubmittedCall,
  isNotSubmittedSafeTx,
  isSubmittedTx,
} from "@/utils/guards";
import { transactionLink } from "@/utils/transaction-link";

import { Skeleton } from "./ui/skeleton";

export const useTimer = (
  duration: number | undefined,
  startedAt: number | undefined
) => {
  const [remainingDuration, setRemainingDuration] = useState<string | null>("");

  useEffect(() => {
    if (startedAt && duration) {
      setRemainingDuration(
        formatDuration(startedAt || 0, (startedAt || 0) + (duration || 0))
      );
    }
  }, [startedAt, duration]);

  useEffect(() => {
    if (!duration || !startedAt) return;
    let interval = null;
    const updateDuration = () => {
      const remaining = formatDuration(Date.now(), startedAt + duration);
      setRemainingDuration(remaining);
    };

    updateDuration();
    interval = setInterval(updateDuration, 1000);
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [duration, startedAt]);

  return remainingDuration;
};

function WaitLineItem({
  step,
  tx,
}: {
  step: WaitStep;
  tx?: Pick<Transaction, "provider">;
}) {
  const remainingDuration = useTimer(
    isWaitStepInProgress(step) ? step.startedAt : undefined,
    isWaitStepInProgress(step) ? step.duration : undefined
  );

  const hasTimeElapsed =
    isWaitStepInProgress(step) && step.startedAt + step.duration < Date.now();

  return (
    <div className="flex gap-4 justify-start items-center w-full">
      <div className="flex items-center gap-2 w-full">
        <div className="w-6 h-6 rounded-full bg-card mx-1">
          <IconTime className="w-6 h-6 fill-foreground" />
        </div>

        <span className="text-sm font-heading leading-none">
          {tx?.provider === RouteProvider.Across
            ? "Wait a short moment"
            : `Wait ${formatDurationToNow(Date.now() + step.duration)}`}
        </span>

        <span className="ml-auto">
          {isWaitStepDone(step) ? (
            <IconCheckCircle className="w-6 h-6 fill-primary" />
          ) : isWaitStepInProgress(step) ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {hasTimeElapsed
                  ? step.checkingLabel
                    ? step.checkingLabel
                    : "Checking..."
                  : !!remainingDuration
                    ? `~${remainingDuration} to go`
                    : ""}
              </span>
              <IconSpinner className="h-6 w-6 p-0.5 text-foreground fill-foreground" />
            </div>
          ) : (
            ""
          )}
        </span>
      </div>
    </div>
  );
}

const commonAnimationProps = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
  transition: { duration: 0.2 },
};

function TransactionLineItem({
  step,
  tx,
}: {
  step: TransactionStep;
  tx?: Pick<Transaction, "provider">;
}) {
  const fee = useNetworkFeeForGasLimit(step.chain.id, step.gasLimit);

  return (
    <div className="flex flex-col">
      <div className="flex gap-1 justify-between items-center relative">
        <div className="flex items-center gap-1.5">
          <NetworkIcon chain={step.chain} className="w-8 h-8 rounded-[10px]" />
          <div className="flex flex-col gap-1 justify-center">
            <span className="text-sm font-heading leading-none">
              {step.label}
            </span>

            {/* View Txn */}
            {step.confirmation &&
              (isConfirmedFailedTx(step.confirmation) ||
                isConfirmedSuccessTx(step.confirmation)) && (
                <a
                  href={transactionLink(
                    step.confirmation.transactionHash,
                    step.chain
                  )}
                  target="_blank"
                  className="text-muted-foreground flex gap-1 items-center text-xs group hover:text-foreground -mt-0.5"
                >
                  <span>View in explorer</span>
                  <IconArrowUpRight className="w-2 h-2 fill-muted-foreground group-hover:fill-foreground" />
                </a>
              )}

            {step.isExpiredAndReturned && tx && isAcrossBridge(tx) && (
              <a
                href={"https://app.across.to/transactions"}
                target="_blank"
                className="text-muted-foreground flex gap-1 items-center text-xs group hover:text-foreground -mt-0.5"
              >
                <span>View on Across</span>
                <IconArrowUpRight className="w-2 h-2 fill-muted-foreground group-hover:fill-foreground" />
              </a>
            )}

            {/* Gas and fees */}
            {!!step.gasLimit && !step.confirmation && (
              <div className="flex gap-1 items-center">
                <IconSimpleGas className="w-3 h-auto fill-muted-foreground" />
                {fee.isLoading ? (
                  <Skeleton className="h-4 w-[88px]" />
                ) : (
                  <>
                    <span className="text-xs text-muted-foreground leading-none">
                      {fee.data?.token.formatted}
                    </span>
                    {fee.data?.fiat?.formatted && (
                      <span className="text-xs text-muted-foreground leading-none  opacity-50">
                        {fee.data?.fiat?.formatted}
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 items-end">
          <AnimatePresence mode="wait" initial={false}>
            {step.isExpiredAndReturned ? (
              <motion.div key="expired-and-returned" {...commonAnimationProps}>
                <IconReturnCircle className="fill-destructive w-6 h-6" />
              </motion.div>
            ) : step.confirmation ? (
              <>
                {isConfirmedSuccessTx(step.confirmation) ? (
                  <motion.div key="confirmed" {...commonAnimationProps}>
                    <IconCheckCircle className="w-6 h-6 fill-primary" />
                  </motion.div>
                ) : isConfirmedFailedTx(step.confirmation) ||
                  isFailedCall(step.confirmation) ? (
                  <motion.div key="failed" {...commonAnimationProps}>
                    <IconCloseCircle className="w-6 h-6 fill-destructive" />
                  </motion.div>
                ) : isNotSubmittedCall(step.confirmation) ||
                  isNotSubmittedSafeTx(step.confirmation) ? (
                  <motion.div
                    key="non-clickable-spinner"
                    {...commonAnimationProps}
                  >
                    <IconSpinner className="h-6 w-6" />
                  </motion.div>
                ) : isSubmittedTx(step.confirmation) ? (
                  <motion.div key="clickable-spinner" {...commonAnimationProps}>
                    <a
                      href={transactionLink(
                        step.confirmation.transactionHash,
                        step.chain
                      )}
                      target="_blank"
                    >
                      <IconSpinner className="h-6 w-6" />
                    </a>
                  </motion.div>
                ) : (
                  <motion.div key="confirmed" {...commonAnimationProps}>
                    <IconCheckCircle className="w-6 h-6 fill-primary" />
                  </motion.div>
                )}
              </>
            ) : step.ButtonComponent ? (
              <motion.div key="button" {...commonAnimationProps}>
                <step.ButtonComponent />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function LineItem(props: {
  step: ActivityStep;
  tx?: Pick<Transaction, "provider">;
}) {
  return (
    <div className="px-3.5 py-3 rounded-xl bg-muted">
      {isWaitStep(props.step) ? (
        <WaitLineItem {...props} step={props.step} />
      ) : (
        <TransactionLineItem {...props} step={props.step} />
      )}
    </div>
  );
}
