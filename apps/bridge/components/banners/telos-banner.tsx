import { useIsTelos } from "@/hooks/apps/use-is-telos";

import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export const TelosBanner = () => {
  const isTelos = useIsTelos();

  if (!isTelos) {
    return null;
  }

  return (
    <Alert>
      <AlertTitle className="mb-3">
        <span className="rounded-full p-1 pr-2 inline-flex items-center bg-muted translate-y-0.5 -translate-x-1 leading-none">
          <img
            src="https://static.optimism.io/data/USDC/logo.png"
            width={181}
            height={181}
            alt="USDC"
            className="rounded-full w-4 h-4"
          />
          <img
            src="https://s3.us-east-2.amazonaws.com/assets.rollbridge.app/3a709a5a46c21b802170e.png"
            width={32}
            height={32}
            alt="USDT"
            className="rounded-full w-4 h-4 -ml-1"
          />
          <img
            src="https://static.optimism.io/data/ETH/logo.svg"
            width={128}
            height={128}
            alt="ETH"
            className="rounded-full w-4 h-4 -ml-1"
          />
          <img
            src="https://s3.us-east-2.amazonaws.com/assets.rollbridge.app/f01685ddbd453909e33f9.png"
            width={128}
            height={128}
            alt="wBTC"
            className="rounded-full w-4 h-4 -ml-1 mr-1.5"
          />
          New
        </span>{" "}
        <span>USDC, USDT, ETH & wBTC on Telos!</span>
      </AlertTitle>
      <AlertDescription className="tracking-tighter text-muted-foreground">
        <p>
          Telos has officially migrated to new and improved USDC, USDT, ETH, and
          wBTC in collaboration with Circle, Stargate, and BitGo—bringing more
          security, liquidity, and interoperability to the ecosystem.
        </p>
        <p>
          For older assets, please use the legacy UI:{" "}
          <a
            href="https://bridgev1.telos.net"
            target="_blank"
            className="underline text-primary"
          >
            bridgev1.telos.net
          </a>
        </p>
      </AlertDescription>
    </Alert>
  );
};
