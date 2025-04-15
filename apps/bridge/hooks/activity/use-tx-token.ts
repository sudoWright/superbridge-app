import { match } from "ts-pattern";

import { ChainDto, TokenDepositDto } from "@/codegen/model";
import { useTxFromTo } from "@/hooks/activity/use-tx-from-to";
import { MultiChainToken } from "@/types/token";
import { Transaction } from "@/types/transaction";
import {
  isAcrossBridge,
  isCcipBridge,
  isCctpBridge,
  isDeposit,
  isEcoBridge,
  isForcedWithdrawal,
  isHyperlaneBridge,
  isLzBridge,
  isOpInteropBridge,
  isRelayBridge,
  isSignetDeposit,
} from "@/utils/guards";
import { isAddressEqual } from "@/utils/is-address-equal";
import { isBridgeable } from "@/utils/is-bridgeable";
import { isNativeToken } from "@/utils/tokens/is-eth";

import { useAllTokens } from "../tokens/use-all-tokens";

const getToken = (
  tokens: MultiChainToken[],
  {
    chain,
    tokenAddress,
  }: {
    chain: ChainDto;
    tokenAddress: string;
  },
  destChain?: ChainDto,
  destTokenAddress?: string
) => {
  const fullTokenBridgeableMatch = tokens.find(
    (t) =>
      destChain &&
      destTokenAddress &&
      t[chain.id]?.address &&
      t[destChain?.id]?.address &&
      isAddressEqual(chain, t[chain.id]!.address, chain, tokenAddress) &&
      isAddressEqual(
        chain,
        t[destChain.id]!.address,
        chain,
        destTokenAddress
      ) &&
      isBridgeable(t[chain.id]!, t[destChain.id]!)
  );
  if (fullTokenBridgeableMatch) {
    return fullTokenBridgeableMatch;
  }

  const bridgeableMatch = tokens.find(
    (t) =>
      destChain &&
      t[chain.id]?.address &&
      t[destChain?.id]?.address &&
      isAddressEqual(chain, t[chain.id]!.address, chain, tokenAddress) &&
      isBridgeable(t[chain.id]!, t[destChain.id]!)
  );
  if (bridgeableMatch) {
    return bridgeableMatch;
  }

  const partial = tokens.find(
    (t) =>
      t[chain.id]?.address &&
      isAddressEqual(chain, t[chain.id]!.address, chain, tokenAddress)
  );

  return partial;
};

const getNativeToken = (
  tokens: MultiChainToken[],
  chainId: number,
  destChainId: number
) =>
  tokens.find(
    (x) =>
      x[chainId] &&
      x[destChainId] &&
      isNativeToken(x) &&
      isBridgeable(x[chainId], x[destChainId])
  );

export function useTxMultichainToken(tx: Transaction | null | undefined) {
  const tokens = useAllTokens();

  const chains = useTxFromTo(tx);
  if (!chains || !tx) {
    return null;
  }

  const { from, to } = chains;

  if (
    isCctpBridge(tx) ||
    isCcipBridge(tx) ||
    isEcoBridge(tx) ||
    isRelayBridge(tx) ||
    isSignetDeposit(tx)
  ) {
    return getToken(
      tokens.data,
      {
        chain: chains.from,
        tokenAddress: tx.token,
      },
      chains.to
    );
  }

  if (isOpInteropBridge(tx)) {
    return getToken(
      tokens.data,
      {
        chain: chains.from,
        tokenAddress: tx.metadata.inputTokenAddress,
      },
      chains.to
    );
  }

  if (isAcrossBridge(tx)) {
    if (tx.metadata.data.isEth) {
      return getNativeToken(tokens.data, from.id, to.id);
    }

    return getToken(
      tokens.data,
      {
        chain: from,
        tokenAddress: tx.metadata.data.inputTokenAddress,
      },
      to
    );
  }

  if (isHyperlaneBridge(tx)) {
    const t = tokens.data.find((x) => {
      const src = x[from.id];
      if (!src?.hyperlane?.router) {
        return false;
      }
      return (
        isAddressEqual(from, src.hyperlane.router, from, tx.token) ||
        isAddressEqual(from, src.address, from, tx.token)
      );
    });

    return t ?? null;
  }

  if (isLzBridge(tx)) {
    const t = tokens.data.find((x) => {
      const src = x[from.id];

      const adapter = src?.lz?.adapter || src?.lzV2?.adapter;
      if (!adapter) {
        return false;
      }

      return (
        isAddressEqual(from, adapter, from, tx.token) ||
        isAddressEqual(from, src.address, from, tx.token)
      );
    });

    return t ?? null;
  }

  const metadata =
    isForcedWithdrawal(tx) && tx.withdrawal
      ? tx.withdrawal.metadata
      : isForcedWithdrawal(tx)
        ? tx.deposit.metadata
        : tx.metadata;

  return match(metadata)
    .with({ type: "eth-deposit" }, () => {
      return getNativeToken(tokens.data, from.id, to.id);
    })
    .with({ type: "token-deposit" }, (m) => {
      const dto = m as TokenDepositDto;
      const fromTokenAddress = isDeposit(tx)
        ? dto.data.l1TokenAddress
        : dto.data.l2TokenAddress;
      const toTokenAddress = isDeposit(tx)
        ? dto.data.l2TokenAddress
        : dto.data.l1TokenAddress;
      return getToken(
        tokens.data,
        {
          chain: from,
          tokenAddress: fromTokenAddress,
        },
        to,
        toTokenAddress
      );
    })
    .otherwise(() => null);
}

export function useTxToken(tx: Transaction | null | undefined) {
  const chains = useTxFromTo(tx);
  const token = useTxMultichainToken(tx);

  if (!chains) {
    return null;
  }

  return token?.[chains.from.id] ?? null;
}
