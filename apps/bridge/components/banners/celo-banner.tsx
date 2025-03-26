import { celo } from "viem/chains";

import { useFromChain, useToChain } from "@/hooks/use-chain";

import { IconArrowUpRight } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export const CeloBanner = () => {
  const from = useFromChain();
  const to = useToChain();

  const enabled = from?.id === celo.id || to?.id === celo.id;

  // if (!enabled) {
  return null;
  // }

  return (
    <Alert>
      <AlertTitle>Want to bridge ETH to Celo L2?</AlertTitle>
      <AlertDescription>
        <p>
          Celo L2 uses Wrapped Ether (WETH) in place of ETH, please wrap your
          ETH before bridging.
        </p>
        <div className="flex gap-1 mt-2.5">
          <Button asChild size={"xs"}>
            <a
              href="https://app.uniswap.org/swap?chain=mainnet&inputCurrency=NATIVE&outputCurrency=0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
              target="_blank"
            >
              <span>Wrap ETH</span>
              <IconArrowUpRight className="ml-1.5 h-2.5 w-auto fill-primary-foreground" />
            </a>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
};
