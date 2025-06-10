import { RouteProvider } from "@/codegen/model";
import { useConfigState } from "@/state/config";
import { isRouteQuoteError } from "@/utils/guards";

import { useBridgeRoutes } from "./use-bridge-routes";

const useValidRouteIds = (
  selectedRouteId: RouteProvider | null
): (RouteProvider | null)[] => {
  if (
    selectedRouteId === RouteProvider.ArbitrumDeposit ||
    selectedRouteId === RouteProvider.ArbitrumWithdrawal
  ) {
    return [RouteProvider.ArbitrumDeposit, RouteProvider.ArbitrumWithdrawal];
  }

  if (
    selectedRouteId === RouteProvider.OptimismDeposit ||
    selectedRouteId === RouteProvider.OptimismWithdrawal ||
    selectedRouteId === RouteProvider.OptimismForcedWithdrawal
  ) {
    return [
      RouteProvider.OptimismDeposit,
      RouteProvider.OptimismWithdrawal,
      RouteProvider.OptimismForcedWithdrawal,
    ];
  }

  if (
    selectedRouteId === RouteProvider.Cctp ||
    selectedRouteId === RouteProvider.CctpV2Fast ||
    selectedRouteId === RouteProvider.CctpV2Standard
  ) {
    return [
      RouteProvider.Cctp,
      RouteProvider.CctpV2Fast,
      RouteProvider.CctpV2Standard,
    ];
  }

  return [selectedRouteId];
};

export const useSelectedBridgeRoute = () => {
  const routes = useBridgeRoutes();
  const routeId = useConfigState.useRouteId();
  const validRouteIds = useValidRouteIds(routeId);

  // take first successful otherwise take first
  if (!routeId) {
    const successful = routes.data?.results.find(
      (x) => !isRouteQuoteError(x.result)
    );
    return {
      isLoading: routes.isLoading,
      data: successful ?? routes.data?.results[0] ?? null,
    };
  }

  // if we've explicitly chosen a route, keep taking that
  // if we explicitly choose a native deposit, it will mean when
  // we switch direction the withdrawal won't render. So ensure
  // we take the opposite
  return {
    isLoading: routes.isLoading,
    data:
      routes.data?.results.find((x) => validRouteIds.includes(x.id)) ?? null,
  };
};
