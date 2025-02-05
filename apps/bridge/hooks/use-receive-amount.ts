import { RouteResultDto } from "@/codegen/model";
import { isRouteQuote } from "@/utils/guards";

import { useSelectedBridgeRoute } from "./routes/use-selected-bridge-route";
import { useDestinationToken, useSelectedToken } from "./tokens/use-token";
import { useGetFormattedAmount } from "./use-get-formatted-amount";

export const useReceiveAmountForRoute = (route: RouteResultDto | null) => {
  const selectedToken = useSelectedToken();
  const destinationToken = useDestinationToken();

  const dstTokenNormalised:
    | {
        coinGeckoId?: string;
        address?: string;
        name?: string;
        decimals?: number;
        symbol: string;
      }
    | null
    | undefined =
    !!selectedToken && !!destinationToken
      ? {
          ...destinationToken,
          // we quote in local decimals
          decimals: selectedToken.decimals,
        }
      : destinationToken;

  const getFormattedAmount = useGetFormattedAmount(dstTokenNormalised);

  const data =
    !!route && isRouteQuote(route.result)
      ? getFormattedAmount(route.result.receive)
      : null;

  return {
    data,
    isFetching: false,
  };
};

export const useReceiveAmount = () => {
  const route = useSelectedBridgeRoute();
  return useReceiveAmountForRoute(route.data);
};
