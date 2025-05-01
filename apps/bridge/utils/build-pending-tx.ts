import {
  ArbitrumDepositRetryableDto,
  ArbitrumWithdrawalDto,
  BridgeWithdrawalDto,
  CcipBridgeDto,
  CcipDomainDto,
  CctpBridgeDto,
  ChainDto,
  DeploymentDto,
  EcoBridgeDto,
  ForcedWithdrawalDto,
  HyperlaneBridgeDto,
  HyperlaneMailboxDto,
  LzBridgeV2Dto,
  LzDomainDto,
  OpInteropBridgeDto,
  PortalDepositDto,
  RelayBridgeDto,
  RelayDomainDto,
  RouteProvider,
  SignetDepositDto,
} from "@/codegen/model";
import { MessageStatus } from "@/constants";
import { ArbitrumMessageStatus } from "@/constants/arbitrum-message-status";
import { AcrossBridgeDto } from "@/types/across";
import { Token } from "@/types/token";
import { isArbitrum, isOptimism } from "@/utils/deployments/is-mainnet";
import { isEth } from "@/utils/tokens/is-eth";

import { lzDurationOverride } from "./lz-duration-override";

export const buildPendingTx = (
  deployment: DeploymentDto | null,
  sender: string,
  recipient: string,
  weiAmount: bigint,
  receiveAmount: bigint,
  fromToken: Token | null,
  toToken: Token | null,
  withdrawing: boolean,
  hash: string,
  force: boolean,
  provider: RouteProvider,
  hyperlaneMailboxes: HyperlaneMailboxDto[],
  ccipDomains: CcipDomainDto[],
  lzDomains: LzDomainDto[],
  relayDomains: RelayDomainDto[],
  { from, to }: { from: ChainDto; to: ChainDto }
) => {
  if (!fromToken || !toToken) {
    return null;
  }

  if (provider == RouteProvider.Across) {
    const b: AcrossBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      deposit: {
        transactionHash: hash,
      },
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      fromChainId: from.id,
      toChainId: to.id,
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      metadata: {
        type: "across-bridge",
        from: sender,
        to: recipient,
        data: {
          isEth: isEth(fromToken),
          inputAmount: weiAmount.toString(),
          outputAmount: receiveAmount.toString(),
          inputTokenAddress: fromToken?.address ?? "",
          outputTokenAddress: toToken?.address ?? "",
        },
      },
      from: sender,
      to: recipient,
      receive: undefined,
      duration: 1000 * 60 * 2,
      type: "across-bridge",
      fill: undefined,
      amount: weiAmount.toString(),
      receiveAmount: receiveAmount.toString(),
      receiveToken: toToken.address,
      token: fromToken.address,
      provider,
    };
    return b;
  }

  if (provider == RouteProvider.Hyperlane) {
    const fromMailbox = hyperlaneMailboxes.find((x) => x.chainId === from.id);
    const toMailbox = hyperlaneMailboxes.find((x) => x.chainId === to.id);
    if (!fromMailbox || !toMailbox) {
      return null;
    }
    const b: HyperlaneBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),

      amount: weiAmount.toString(),
      type: "hyperlane-bridge",
      receive: undefined,
      duration: 1000 * 60 * 2,

      fromDomain: fromMailbox.domain,
      toDomain: toMailbox.domain,
      from: sender,
      to: recipient,
      token: fromToken.hyperlane?.router ?? "",
      fromChainId: from.id,
      toChainId: to.id,
      provider,
      hyperlaneMessageId: "",
      receiveAmount: receiveAmount.toString(),
      receiveToken: toToken.hyperlane?.router ?? "",
    };
    return b;
  }

  if (provider == RouteProvider.Lz) {
    const fromDomain = lzDomains.find((x) => x.chainId === from.id);
    const toDomain = lzDomains.find((x) => x.chainId === to.id);
    if (!fromDomain || !toDomain) {
      return null;
    }
    const b: LzBridgeV2Dto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),

      amount: weiAmount.toString(),
      receiveAmount: receiveAmount.toString(),
      type: "lz-bridge",
      receive: undefined,
      duration: lzDurationOverride(from, to, fromToken),

      from: sender,
      fromEid: fromDomain.eId,
      toEid: toDomain.eId,

      to: recipient,
      token: fromToken.address,

      fromChainId: from.id,
      toChainId: to.id,
      receiveToken: toToken.address,
      provider,
    };
    return b;
  }

  if (provider == RouteProvider.Ccip) {
    const fromDomain = ccipDomains.find((x) => x.chainId === from.id);
    const toDomain = ccipDomains.find((x) => x.chainId === to.id);
    if (!fromDomain || !toDomain) {
      return null;
    }
    const b: CcipBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),

      amount: weiAmount.toString(),
      receiveAmount: receiveAmount.toString(),
      type: "ccip-bridge",
      receive: undefined,
      duration: 1000 * 60 * 25,

      from: sender,
      fromSelector: fromDomain.selector,
      toSelector: toDomain.selector,

      to: recipient,
      token: fromToken.address,
      provider,
      fromChainId: from.id,
      toChainId: to.id,
      receiveToken: toToken.address,
    };
    return b;
  }

  if (provider === RouteProvider.Cctp) {
    const b: CctpBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      bridge: {
        transactionHash: hash,
      },
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      receive: undefined,
      receiveAmount: undefined,
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      amount: weiAmount.toString(),
      fromChainId: from.id,
      toChainId: to.id,
      type: "cctp-bridge",
      relay: undefined,
      token: fromToken.address,
      from: sender,
      to: recipient,
      recipient,
      sender: sender,
      duration: 60_000 * 25,
      provider,
      receiveToken: toToken.address,
    };
    return b;
  }

  if (provider === RouteProvider.OptimismInterop) {
    const b: OpInteropBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      fromChainId: from.id,
      toChainId: to.id,
      type: "interop",
      relay: undefined,
      from: recipient,
      to: sender,
      duration: 10_000,
      metadata: {
        inputAmount: weiAmount.toString(),
        inputTokenAddress: fromToken.address,
        outputAmount: weiAmount.toString(),
        type: "op-interop-bridge",
      },
      provider,
      token: fromToken.address,
      receiveToken: toToken.address,
      amount: weiAmount.toString(),
      receiveAmount: undefined,
      receive: undefined,
    };
    return b;
  }

  if (provider === RouteProvider.Eco) {
    const b: EcoBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      fromChainId: from.id,
      toChainId: to.id,
      type: "eco-bridge",
      amount: weiAmount.toString(),
      receiveAmount: receiveAmount.toString(),
      from: recipient,
      to: sender,
      duration: 10_000,
      token: fromToken.address,
      receive: undefined,
      provider,
      receiveToken: toToken.address,
      refund: undefined,
    };
    return b;
  }

  if (provider === RouteProvider.Relay) {
    const fromDomain = relayDomains.find((x) => x.chainId === from.id);
    const toDomain = relayDomains.find((x) => x.chainId === to.id);
    if (!fromDomain || !toDomain) {
      return null;
    }
    const b: RelayBridgeDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      fromChainId: fromDomain.relayChainId,
      toChainId: toDomain.relayChainId,
      type: "relay-bridge",
      amount: weiAmount.toString(),
      receiveAmount: receiveAmount.toString(),
      from: recipient,
      to: sender,
      duration: 10_000,
      token: fromToken.address,
      receiveToken: toToken.address,
      receive: undefined,
      provider,
    };
    return b;
  }

  if (provider === RouteProvider.Signet) {
    const fromDomain = relayDomains.find((x) => x.chainId === from.id);
    const toDomain = relayDomains.find((x) => x.chainId === to.id);
    if (!fromDomain || !toDomain) {
      return null;
    }
    const b: SignetDepositDto = {
      id: Math.random().toString(),
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      fromChainId: fromDomain.relayChainId,
      toChainId: toDomain.relayChainId,
      type: "signet-deposit",
      amount: weiAmount.toString(),
      from: recipient,
      to: sender,
      duration: 10_000,
      token: fromToken.address,
      receive: undefined,
      provider,
      receiveToken: toToken.address,
      receiveAmount: undefined,
    };
    return b;
  }

  if (!deployment) {
    return null;
  }

  const metadata = isEth(toToken)
    ? {
        type: "eth-deposit",
        from: sender,
        to: recipient,
        data: {
          amount: weiAmount.toString(),
          receiveAmount: receiveAmount.toString(),
        },
      }
    : {
        type: "token-deposit",
        from: sender,
        to: recipient,
        data: {
          amount: weiAmount.toString(),
          receiveAmount: receiveAmount.toString(),
          l1TokenAddress: withdrawing ? toToken.address : fromToken.address,
          l2TokenAddress: withdrawing ? fromToken.address : toToken.address,
        },
      };

  if (isOptimism(deployment) && withdrawing) {
    if (force) {
      const w: ForcedWithdrawalDto = {
        type: "forced-withdrawal",
        deposit: {
          type: "deposit",
          id: Math.random().toString(),
          createdAt: new Date().toString(),
          updatedAt: new Date().toString(),
          l1ChainId: deployment.l1ChainId,
          l2ChainId: deployment.l2ChainId,
          metadata,
          l2TransactionHash: "", // not used on the frontend
          // @ts-expect-error
          deposit: {
            transactionHash: hash,
          },
          // @ts-expect-error
          send: {
            transactionHash: hash,
          },
          from: sender,
          to: recipient,
          status: MessageStatus.UNCONFIRMED_L1_TO_L2_MESSAGE,
          deploymentId: deployment.id,
          provider,
          token: fromToken.address,
          fromChainId: from.id,
          toChainId: to.id,
          receiveToken: toToken.address,
          receive: undefined,
          relay: undefined,
          amount: metadata.data.amount,
          receiveAmount: metadata.data.receiveAmount,
        },
        provider,
        id: Math.random().toString(),
      };
      return w;
    } else {
      const w: BridgeWithdrawalDto = {
        type: "withdrawal",
        id: Math.random().toString(),
        createdAt: new Date().toString(),
        updatedAt: new Date().toString(),
        l1ChainId: deployment.l1ChainId,
        l2ChainId: deployment.l2ChainId,
        from: sender,
        to: recipient,
        // @ts-expect-error
        withdrawal: {
          transactionHash: hash,
        },
        // @ts-expect-error
        send: {
          transactionHash: hash,
        },
        metadata,
        status: MessageStatus.STATE_ROOT_NOT_PUBLISHED,
        deploymentId: deployment.id,
        provider,
        token: fromToken.address,
        fromChainId: from.id,
        toChainId: to.id,
        receiveToken: toToken.address,
        amount: metadata.data.amount,
        receiveAmount: metadata.data.receiveAmount,
      };
      return w;
    }
  }

  if (isOptimism(deployment) && !withdrawing) {
    const a: PortalDepositDto = {
      type: "deposit",
      id: Math.random().toString(),
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      // @ts-expect-error
      deposit: {
        transactionHash: hash,
      },
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      metadata,
      status: MessageStatus.UNCONFIRMED_L1_TO_L2_MESSAGE,
      deploymentId: deployment.id,
      from: sender,
      to: recipient,
      provider,
      token: fromToken.address,
      fromChainId: from.id,
      toChainId: to.id,
      receiveToken: toToken.address,
      l2TransactionHash: "",
      amount: metadata.data.amount,
      receiveAmount: metadata.data.receiveAmount,
    };
    return a;
  }

  if (isArbitrum(deployment) && !withdrawing) {
    const a: ArbitrumDepositRetryableDto = {
      type: "arbitrum-deposit-retryable",
      // @ts-expect-error
      deposit: {
        transactionHash: hash,
      },
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      id: Math.random().toString(),
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      l2TransactionHash: "",
      metadata,
      deploymentId: deployment.id,
      from: sender,
      to: recipient,
      provider,
      token: fromToken.address,
      fromChainId: from.id,
      toChainId: to.id,
      receiveToken: toToken.address,
      amount: metadata.data.amount,
      receiveAmount: metadata.data.receiveAmount,
    };

    return a;
  }

  if (isArbitrum(deployment) && withdrawing) {
    const w: ArbitrumWithdrawalDto = {
      type: "arbitrum-withdrawal",
      id: Math.random().toString(),
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      // @ts-expect-error
      withdrawal: {
        transactionHash: hash,
      },
      // @ts-expect-error
      send: {
        transactionHash: hash,
      },
      metadata,
      status: ArbitrumMessageStatus.UNCONFIRMED,
      deploymentId: deployment.id,
      from: sender,
      to: recipient,
      provider,
      token: fromToken.address,
      fromChainId: from.id,
      toChainId: to.id,
      receiveToken: toToken.address,
      amount: metadata.data.amount,
      receiveAmount: metadata.data.receiveAmount,
    };
    return w;
  }
};
