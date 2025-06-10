import clsx from "clsx";
import { formatDistanceToNowStrict } from "date-fns";
import { useEffect, useState } from "react";

import { ArbitrumMessageStatus } from "@/constants/arbitrum-message-status";
import { useIsExpiredAndReturnedBridge } from "@/hooks/across/use-is-expired-and-returned";
import { useFinalisingTx } from "@/hooks/activity/use-finalising-tx";
import { useInitiatingTx } from "@/hooks/activity/use-initiating-tx";
import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxDeployment } from "@/hooks/activity/use-tx-deployment";
import { useTxDuration } from "@/hooks/activity/use-tx-duration";
import { useTxFromTo } from "@/hooks/activity/use-tx-from-to";
import { useTxProvider } from "@/hooks/activity/use-tx-provider";
import { useTxTimestamp } from "@/hooks/activity/use-tx-timestamp";
import {
  useTxMultichainToken,
  useTxToken,
} from "@/hooks/activity/use-tx-token";
import { useProviderName } from "@/hooks/providers/use-provider-name";
import { useModal } from "@/hooks/use-modal";
import { useLocalTransactions } from "@/state/local-txs";
import { Transaction } from "@/types/transaction";
import { isOptimism } from "@/utils/deployments/is-mainnet";
import { formatDurationToNow } from "@/utils/get-period";
import {
  isArbitrumWithdrawal,
  isCctpBridge,
  isCctpV2Bridge,
  isConfirmedFailedTx,
  isConfirmedSuccessTx,
  isConfirmedTx,
  isFailedCall,
  isOptimismForcedWithdrawal,
  isOptimismWithdrawal,
} from "@/utils/guards";

import { MessageStatus } from "../constants";
import {
  IconCaretRight,
  IconCheckCircle,
  IconCloseCircle,
  IconEscapeHatch,
  IconReturnCircle,
  IconSpinner,
  IconTime,
} from "./icons";
import { NetworkIcon } from "./network-icon";
import { TokenIcon } from "./token-icon";

const useNextStateChangeTimestamp = (tx: Transaction) => {
  const initiatingTx = useInitiatingTx(tx);
  const deployment = useTxDeployment(tx);
  const duration = useTxDuration(tx);

  if (!initiatingTx) {
    return null;
  }

  if (!isConfirmedTx(initiatingTx)) {
    return {
      description: "Submitting bridge",
    };
  }

  if (isOptimismWithdrawal(tx) || isOptimismForcedWithdrawal(tx)) {
    if (isOptimismForcedWithdrawal(tx) && !tx.withdrawal) {
      return {
        description: "Waiting for rollup withdrawal",
        timestamp: initiatingTx.timestamp + (deployment?.depositDuration ?? 0),
      };
    }

    const withdrawal = isOptimismWithdrawal(tx) ? tx : tx.withdrawal;
    const status = isOptimismWithdrawal(tx) ? tx.status : tx.withdrawal?.status;
    if (!withdrawal || !status) {
      return null;
    }

    if (
      status === MessageStatus.STATE_ROOT_NOT_PUBLISHED &&
      isConfirmedTx(withdrawal.send)
    ) {
      return {
        description:
          !!deployment &&
          isOptimism(deployment) &&
          deployment?.contractAddresses.disputeGameFactory
            ? "Waiting for dispute game"
            : "Waiting for state root",

        timestamp: withdrawal.send.timestamp + (deployment?.proveDuration ?? 0),
      };
    }

    if (withdrawal.prove && status === MessageStatus.IN_CHALLENGE_PERIOD) {
      return {
        description: "Challenge period",
        timestamp:
          withdrawal.prove.timestamp + (deployment?.finalizeDuration ?? 0),
      };
    }

    return null;
  }

  let description = "";

  if (isArbitrumWithdrawal(tx)) {
    return {
      description: "In challenge period",
      timestamp: initiatingTx.timestamp + (deployment?.finalizeDuration ?? 0),
    };
  } else if (isCctpBridge(tx)) {
    description = "Waiting for Circle attestation";
  } else {
    description = `Waiting for confirmation`;
  }

  return {
    timestamp: initiatingTx.timestamp + (duration ?? 0),
    description,
  };
};

type ActionStatus = { description: string; button: string };
type WaitStatus = { description: string; timestamp: number };
type GeneralStatus = { description: string };
type NoStatus = null;

type Status = ActionStatus | WaitStatus | NoStatus | GeneralStatus;

const isActionStatus = (x: Status): x is ActionStatus => {
  return !!(x as ActionStatus | NoStatus)?.button;
};

const isWaitStatus = (x: Status): x is WaitStatus => {
  return !!(x as WaitStatus | NoStatus)?.timestamp;
};

const isGeneralStatus = (x: Status): x is GeneralStatus => {
  return !!(x as GeneralStatus)?.description;
};

const useStatus = (tx: Transaction): Status => {
  const action = useAction(tx);
  const chains = useTxFromTo(tx);
  const nextStateChangeTimestamp = useNextStateChangeTimestamp(tx);

  if (!chains) {
    return null;
  }

  if (action === "prove") {
    return {
      description: `Ready to prove`,
      button: "Prove",
    };
  }

  if (action === "finalize") {
    return {
      description: `Ready to finalize`,
      button: "Get",
    };
  }

  if (action === "mint") {
    return {
      description: `Ready to mint`,
      button: "Get",
    };
  }

  return nextStateChangeTimestamp;
};

const ActionRow = ({ tx }: { tx: Transaction }) => {
  const status = useStatus(tx);

  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);

  useEffect(() => {
    let interval = null;
    if (status && isWaitStatus(status)) {
      const updateTimeRemaining = () => {
        setTimeRemaining(formatDurationToNow(status.timestamp));
      };

      updateTimeRemaining();
      interval = setInterval(updateTimeRemaining, 5_000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [status]);

  if (!status) {
    return null;
  }

  return (
    <div className="w-full flex items-center justify-between gap-2">
      <div className="flex gap-2 items-center rounded-full border border-muted pl-2 pr-3 py-1.5">
        <IconSpinner className="fill-muted-foreground text-muted-foreground w-4 h-4" />
        <span className="text-xs lg:text-sm text-muted-foreground">
          {status.description}
        </span>
      </div>

      {isActionStatus(status) ? (
        <div className="flex gap-1.5 items-center rounded-full bg-primary pr-2 pl-3 py-1.5">
          <span className="text-xs lg:text-sm text-primary-foreground">
            {status.button}
          </span>
          <IconCaretRight className="fill-primary-foreground w-3 h-3" />
        </div>
      ) : isWaitStatus(status) && status.timestamp > Date.now() ? (
        <div className="flex gap-1.5 items-center rounded-full bg-muted pr-2 pl-3 py-1.5">
          <span className="text-xs lg:text-sm text-muted-foreground">
            ~{timeRemaining} to go
          </span>
          <IconTime className="w-4 h-4 fill-muted-foreground animate-wiggle-waggle" />
        </div>
      ) : (
        isGeneralStatus(status) && <></>
      )}
    </div>
  );
};

const useIsSuccessfulBridge = (tx: Transaction) => {
  const finalTx = useFinalisingTx(tx);
  return finalTx && isConfirmedSuccessTx(finalTx);
};

const useIsFailedBridge = (tx: Transaction, index?: number) => {
  const initialTx = useInitiatingTx(tx);
  return (
    !!initialTx && (isConfirmedFailedTx(initialTx) || isFailedCall(initialTx))
  );
};

const useIsInProgress = (tx: Transaction) => {
  const isFailed = useIsFailedBridge(tx);
  const isExpiredAndReturned = useIsExpiredAndReturnedBridge(tx);
  const finalTx = useFinalisingTx(tx);
  return !isFailed && !isExpiredAndReturned && !finalTx;
};

const useAction = (tx: Transaction) => {
  if (isOptimismWithdrawal(tx) || isOptimismForcedWithdrawal(tx)) {
    const status = isOptimismWithdrawal(tx) ? tx.status : tx.withdrawal?.status;
    if (!status) {
      return null;
    }

    return status === MessageStatus.READY_TO_PROVE
      ? "prove"
      : status === MessageStatus.READY_FOR_RELAY
        ? "finalize"
        : null;
  }

  if (isArbitrumWithdrawal(tx)) {
    return tx.status === ArbitrumMessageStatus.CONFIRMED ? "finalize" : null;
  }

  if (
    (isCctpBridge(tx) || isCctpV2Bridge(tx)) &&
    isConfirmedSuccessTx(tx.send)
  ) {
    return tx.send.timestamp + tx.duration < Date.now() ? "mint" : null;
  }

  return null;
};

const useProgressBars = (
  tx: Transaction
): { status: "done" | "in-progress" | "not-started"; name: string }[] => {
  const initiatingTx = useInitiatingTx(tx);
  const finalisingTx = useFinalisingTx(tx);
  const proveTx = isOptimismWithdrawal(tx)
    ? tx.prove
    : isOptimismForcedWithdrawal(tx)
      ? tx.withdrawal?.prove
      : null;
  const pendingFinalises = useLocalTransactions.usePendingFinalises();

  const pendingFinalise = pendingFinalises.find((f) => f.id === tx.id);

  const bars: {
    status: "done" | "in-progress" | "not-started";
    name: string;
  }[] = [];
  if (initiatingTx && isConfirmedSuccessTx(initiatingTx)) {
    bars.push({ status: "done", name: "initiating" });
  } else {
    bars.push({ status: "in-progress", name: "initiating" });
  }

  if (isOptimismWithdrawal(tx) || isOptimismForcedWithdrawal(tx)) {
    if (proveTx) {
      bars.push({ status: "done", name: "prove" });
    } else if (initiatingTx && !isConfirmedSuccessTx(initiatingTx)) {
      bars.push({ status: "not-started", name: "prove" });
    } else {
      bars.push({ status: "in-progress", name: "prove" });
    }

    if (finalisingTx) {
      bars.push({ status: "done", name: "finalise" });
    } else if (proveTx || pendingFinalise) {
      bars.push({ status: "in-progress", name: "finalise" });
    } else {
      bars.push({ status: "not-started", name: "finalise" });
    }

    return bars;
  }

  if (initiatingTx && !isConfirmedTx(initiatingTx)) {
    bars.push({ status: "not-started", name: "finalise" });
  } else if (finalisingTx) {
    bars.push({ status: "done", name: "finalise" });
  } else {
    bars.push({ status: "in-progress", name: "finalise" });
  }

  return bars;
};

export const TransactionRowV2 = ({
  tx,
  index,
}: {
  tx: Transaction;
  index: number;
}) => {
  const token = useTxToken(tx);
  const multichainToken = useTxMultichainToken(tx);

  const chains = useTxFromTo(tx);
  const modal = useModal("TransactionDetails");
  const timestamp = useTxTimestamp(tx);
  const amount = useTxAmount(tx, token);

  const isSuccessful = useIsSuccessfulBridge(tx);
  const isExpiredAndReturned = useIsExpiredAndReturnedBridge(tx);
  const isFailed = useIsFailedBridge(tx, index);
  const isInProgress = useIsInProgress(tx);
  const bars = useProgressBars(tx);

  const provider = useTxProvider(tx);
  const providerName = useProviderName(
    provider,
    multichainToken?.[chains?.from.id ?? 0] ?? null,
    multichainToken?.[chains?.to.id ?? 0] ?? null
  );

  return (
    <div
      className="bg-card w-full rounded-xl flex gap-2.5 lg:gap-3 p-6 pb-5 lg:p-8 lg:pb-7 relative"
      key={tx.id}
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        modal.open(tx.id);
      }}
    >
      <TokenIcon
        token={token ?? null}
        className="h-10 w-10 lg:h-12 lg:w-12 shrink-0 lg:mt-1"
      />
      <div className="flex flex-col w-full gap-3">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1 lg:gap-0">
            <span className="text-xs lg:text-sm text-muted-foreground leading-none">
              {formatDistanceToNowStrict(timestamp)} ago
            </span>
            <span className="text-2xl lg:text-3xl leading-none">
              {amount?.text}
            </span>
          </div>
          <div className="flex items-center -mt-1 lg:mt-0.5 gap-2">
            <span className="text-xs text-right text-muted-foreground">
              <span className="hidden md:inline">Via</span> {providerName}
            </span>
            {provider === "OptimismForcedWithdrawal" && (
              <div className="bg-muted rounded-full px-1 flex items-center gap-1">
                <IconEscapeHatch className="w-6 h-6 shrink-0" />
              </div>
            )}
            <div className="flex items-center">
              <NetworkIcon
                chain={chains?.from}
                className="h-5 w-5 rounded-xs shadow-sm"
              />
              <NetworkIcon
                chain={chains?.to}
                className="h-5 w-5 rounded-xs -ml-0.5 s shadow-sm"
              />
            </div>
          </div>
        </div>
        {isInProgress && (
          <>
            <div>
              <div className="w-full flex items-center gap-1">
                {bars.map((bar) => (
                  <div
                    key={`${tx.id}-${bar.name}`}
                    className={clsx(
                      "w-full h-1.5 rounded-full",
                      bar.status === "done" && "bg-primary",
                      bar.status === "in-progress" &&
                        "bg-primary animate-pulse",
                      bar.status === "not-started" && "bg-muted"
                    )}
                  ></div>
                ))}
              </div>
            </div>
            <ActionRow tx={tx} />
          </>
        )}
        {isSuccessful && (
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center rounded-full border pl-2 pr-3 py-1.5">
              <IconCheckCircle className="fill-primary w-4 h-4" />
              <span className="text-xs lg:text-sm">Bridge successful</span>
            </div>
          </div>
        )}
        {isExpiredAndReturned && (
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center rounded-full border pl-2 pr-3 py-1.5">
              <IconReturnCircle className="fill-destructive w-4 h-4" />
              <span className="text-xs lg:text-sm">
                Bridge expired & returned
              </span>
            </div>
          </div>
        )}
        {isFailed && (
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center rounded-full border pl-2 pr-3 py-1.5">
              <IconCloseCircle className="fill-destructive w-4 h-4" />
              <span className="text-xs lg:text-sm">Bridge failed</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
