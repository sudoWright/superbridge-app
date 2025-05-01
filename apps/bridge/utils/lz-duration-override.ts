import { BridgeableTokenDto, ChainDto } from "@/codegen/model";
import { blocktimes } from "@/constants/block-times";

const defaultLzDuration = 1000 * 60 * 3;

export const lzDurationOverride = (
  from: ChainDto | null | undefined,
  to: ChainDto | null | undefined,
  token: BridgeableTokenDto | null | undefined
) => {
  const blocktime = blocktimes[from?.id ?? 0];
  const confirmations = token?.lzV2?.confirmations?.[to?.id ?? 0];

  if (blocktime && confirmations) {
    const duration = blocktime * confirmations;
    if (duration > defaultLzDuration) {
      return duration;
    }
  }

  return defaultLzDuration;
};
