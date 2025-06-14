import clsx from "clsx";
import { useEffect, useState } from "react";
import { zeroAddress } from "viem";

import { BridgeableTokenDto } from "@/codegen/model";
import { chainIcons } from "@/config/chain-icon-overrides";

export const TokenIcon = ({
  token,
  className,
}: {
  token:
    | Pick<BridgeableTokenDto, "logoURI" | "symbol" | "address" | "chainId">
    | null
    | undefined;
  className?: string;
}) => {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [token?.logoURI]);

  if (token?.address === zeroAddress) {
    return <NativeTokenIcon token={token} className={className} />;
  }

  if (error || !token?.logoURI) {
    return (
      <div
        className={clsx(
          className,
          "flex rounded-full bg-zinc-400 dark:bg-zinc-800 overflow-hidden font-heading border p-1 text-xs items-center justify-center text-white"
        )}
      >
        {(token?.symbol ?? "TOK").substring(0, 3)}
      </div>
    );
  }
  return (
    <img
      loading="lazy"
      src={token?.logoURI}
      className={clsx(className, "rounded-full bg-zinc-50 overflow-hidden")}
      onError={() => setError(true)}
      alt={`${token?.symbol} image`}
    />
  );
};

const nativeTokenIconMap: { [symbol: string]: string | undefined } = {
  ETH: "/img/networks/ethereum.svg",
  SOL: "/img/networks/solana.png",
  USDe: "/img/gas-tokens/usde.png",
  TAO: "/img/gas-tokens/tao.png",
  BNB: "/img/gas-tokens/bnb.png",
};

export const NativeTokenIcon = ({
  token,
  className,
}: {
  token:
    | Pick<BridgeableTokenDto, "logoURI" | "symbol" | "address" | "chainId">
    | null
    | undefined;
  className?: string;
}) => {
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
  }, [token?.logoURI]);

  const src =
    token?.logoURI ||
    nativeTokenIconMap[token?.symbol ?? ""] ||
    chainIcons[token?.chainId ?? 0];

  if (error || !src) {
    return (
      <div
        className={clsx(
          className,
          "flex rounded-full bg-zinc-400 dark:bg-zinc-800 overflow-hidden font-heading border p-1 text-xs items-center justify-center text-white"
        )}
      >
        {(token?.symbol ?? "TOK").substring(0, 3)}
      </div>
    );
  }

  return (
    <img
      loading="lazy"
      src={src}
      className={clsx(className, "rounded-full bg-zinc-50 overflow-hidden")}
      onError={() => setError(true)}
      alt={`${token?.symbol} image`}
    />
  );
};
