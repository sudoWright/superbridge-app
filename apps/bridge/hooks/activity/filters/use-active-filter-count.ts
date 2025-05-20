import { isPresent } from "ts-is-present";

import { useActivityFiltersState } from "@/state/activity-filters";

export const useActiveFilterCount = () => {
  const fromChainId = useActivityFiltersState.useFromChainId();
  const toChainId = useActivityFiltersState.useToChainId();
  const status = useActivityFiltersState.useStatus();

  return [fromChainId, toChainId, status].filter(isPresent).length;
};
