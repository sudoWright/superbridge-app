import { Address, checksumAddress, isAddress } from "viem";

import { useTokenBalance } from "@/hooks/balances/use-token-balance";
import { useBridgeGasEstimateStatus } from "@/hooks/bridge/use-bridge-gas-estimate";
import { useSelectedToken } from "@/hooks/tokens";
import { useWeiAmount } from "@/hooks/use-wei-amount";

import { IconUSDT } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

const tokensWithApprovalQuirk: Address[] = [
  // USDT
  "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  // MASQ
  "0x06F3C323f0238c72BF35011071f2b5B7F43A054c",
  // TRAC
  "0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F",
  // RSC
  "0xd101dcc414f310268c37eeb4cd376ccfa507f571",
];

export const UsdtApprovalBanner = () => {
  const token = useSelectedToken();
  const status = useBridgeGasEstimateStatus();
  const balance = useTokenBalance(token);
  const wei = useWeiAmount();

  if (
    !!token &&
    isAddress(token.address) &&
    tokensWithApprovalQuirk.includes(checksumAddress(token.address)) &&
    status.data === false &&
    balance.data !== BigInt(0) &&
    wei <= balance.data
  ) {
    return (
      <a
        href="https://help.superbridge.app/en/articles/10349380-token-approval-quirks"
        target="_blank"
      >
        <Alert>
          <IconUSDT className="w-7 mt-1 h-auto animate-wiggle-waggle" />
          <AlertTitle>Having trouble bridging {token.symbol}?</AlertTitle>
          <AlertDescription>
            <div className="text-foreground">
              You might need to reset your approval. Checkout the{" "}
              <span className="underline">Help Center article</span> for more
              information.
            </div>
          </AlertDescription>
        </Alert>
      </a>
    );
  }

  return null;
};
