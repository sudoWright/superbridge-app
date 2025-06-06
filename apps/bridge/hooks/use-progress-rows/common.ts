import { ChainDto, ConfirmationDtoV2 } from "@/codegen/model";
import { Confirmation } from "@/types/transaction";
import { isConfirmedSuccessTx } from "@/utils/guards";

export enum ProgressRowStatus {
  NotDone = "not-done",
  InProgress = "in-progress",
  Done = "done",
  Reverted = "reverted",
}

export type TransactionStep = {
  label: string;
  gasLimit?: number | bigint;
  chain: ChainDto;
  ButtonComponent?: () => JSX.Element;
  confirmation?: Confirmation;
  isExpiredAndReturned?: boolean;
};

export type WaitStepInProgress = {
  startedAt: number;
  duration: number;
  label: string;
  checkingLabel: string | undefined;
};
export type WaitStepDone = {
  duration: number;
  done: true;
  label: string;
  checkingLabel: string | undefined;
};
export type WaitStepNotStarted = {
  duration: number;
  label: string;
  checkingLabel: string | undefined;
};

export type WaitStep = WaitStepInProgress | WaitStepNotStarted | WaitStepDone;

export type ActivityStep = WaitStep | TransactionStep;

export const isWaitStep = (x: ActivityStep): x is WaitStep => {
  return typeof (x as WaitStep).duration === "number";
};

export const isWaitStepInProgress = (x: WaitStep): x is WaitStepInProgress => {
  return typeof (x as WaitStepInProgress).startedAt === "number";
};

export const isWaitStepDone = (x: WaitStep): x is WaitStepDone => {
  return (x as WaitStepDone).done === true;
};

export const isTransactionStep = (x: ActivityStep): x is TransactionStep => {
  return "chain" in x;
};

/**
 * Buttons are always dependent on some wait period elapsing.
 */
export const isButtonEnabled = (
  timestamp: number | undefined,
  duration: number
) => {
  if (!timestamp) return false;
  return timestamp + duration < Date.now();
};

export const buildWaitStep = (
  label: string,
  start: Confirmation | undefined,
  end: ConfirmationDtoV2 | undefined,
  duration: number,
  done: boolean | undefined,
  showActualDuration = true,
  checkingLabel?: string
): WaitStep => {
  if (
    start &&
    end &&
    isConfirmedSuccessTx(start) &&
    isConfirmedSuccessTx(end)
  ) {
    let actualDuration = end.timestamp - start.timestamp;
    if (!showActualDuration) {
      actualDuration = duration;
    }
    if (actualDuration < 0) {
      actualDuration = duration;
    }
    const a: WaitStepDone = {
      duration: actualDuration,
      done: true,
      label,
      checkingLabel,
    };
    return a;
  }

  if (done) {
    const a: WaitStepDone = { duration, done: true, label, checkingLabel };
    return a;
  }

  if (!start || !isConfirmedSuccessTx(start)) {
    const a: WaitStepNotStarted = { duration, label, checkingLabel };
    return a;
  }

  const a: WaitStepInProgress = {
    duration,
    startedAt: start.timestamp,
    label,
    checkingLabel,
  };
  return a;
};
