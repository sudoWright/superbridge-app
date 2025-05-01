import { RouteProvider } from "@/codegen/model";
import { isRouteQuote, isRouteWaitStep } from "@/utils/guards";
import { lzDurationOverride } from "@/utils/lz-duration-override";

import { Period, getPeriod } from "../utils/get-period";
import { useSelectedBridgeRoute } from "./routes/use-selected-bridge-route";
import { useSelectedToken } from "./tokens";
import { useFromChain, useToChain } from "./use-chain";
import { useTransformPeriodText } from "./use-transform-period-text";

export const useApproxTotalBridgeTimeForRoute = (
  route: ReturnType<typeof useSelectedBridgeRoute>
) => {
  const token = useSelectedToken();
  const from = useFromChain();
  const to = useToChain();

  let data: null | Period = null;

  if (route.data?.result && isRouteQuote(route.data.result)) {
    let ms = 0;
    if (route.data.id === RouteProvider.Lz) {
      ms = lzDurationOverride(from, to, token);
    } else {
      ms = route.data.result.steps.reduce(
        (accum, x) => (isRouteWaitStep(x) ? x.duration + accum : accum),
        0
      );
    }

    data = getPeriod(ms / 1000);
  }

  return {
    isLoading: route.isLoading,
    data,
  };
};

export const useApproxTotalBridgeTime = () => {
  const route = useSelectedBridgeRoute();
  return useApproxTotalBridgeTimeForRoute(route);
};

export const useApproxTotalBridgeTimeTextForRoute = (
  route: ReturnType<typeof useSelectedBridgeRoute>
) => {
  const time = useApproxTotalBridgeTimeForRoute(route);

  const transformPeriod = useTransformPeriodText();

  if (time.isLoading) {
    return {
      data: null,
      isLoading: time.isLoading,
    };
  }

  if (!time.data) {
    return {
      isLoading: false,
      data: null,
    };
  }

  return {
    data: transformPeriod("transferTime", {}, time.data),
    isLoading: false,
  };
};

export const useApproxTotalBridgeTimeText = () => {
  const route = useSelectedBridgeRoute();
  return useApproxTotalBridgeTimeTextForRoute(route);
};
