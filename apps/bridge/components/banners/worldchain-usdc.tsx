import { worldchain } from "viem/chains";

import { useMultichainToken } from "@/hooks/tokens";
import { useFromChain, useToChain } from "@/hooks/use-chain";

import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export const useIsUsdcBeingUpgraded = () => {
  const from = useFromChain();
  const to = useToChain();
  const multichainToken = useMultichainToken();

  // bridged usdc upgrade
  if (from?.id === worldchain.id || to?.id === worldchain.id) {
    if (
      multichainToken?.[from?.id ?? 0]?.address.toLowerCase() ===
        "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48".toLowerCase() ||
      multichainToken?.[to?.id ?? 0]?.address.toLowerCase() ===
        "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48".toLowerCase()
    ) {
      return true;
    }
  }

  return false;
};

export const WorldchainUsdcBanner = () => {
  const isUsdcBeingUpgraded = useIsUsdcBeingUpgraded();

  if (isUsdcBeingUpgraded) {
    return (
      <Alert>
        <AlertTitle>USDC bridging for World Chain is disabled</AlertTitle>
        <AlertDescription>
          <p>
            Circle has recently taken over control of USDC on World Chain and
            will be enabling it for multichain bridging via CCTP.
          </p>

          <p>Please check back after June 11th.</p>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};
