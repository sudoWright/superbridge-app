import {
  AcrossBridgeMetadataDto,
  EthDepositDto,
  RouteProvider,
  TokenDepositDto,
} from "@/codegen/model";
import { routeProviderToTransactionType } from "@/components/route-provider-icon";
import { MessageStatus } from "@/constants";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useRecipient, useSender } from "@/hooks/recipient/use-recipient";
import { useDestinationToken, useSelectedToken } from "@/hooks/tokens";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import {
  Confirmation,
  OptimismDepositBridge,
  OptimismForcedWithdrawalBridge,
  Transaction,
} from "@/types/transaction";
import { isEth } from "@/utils/tokens/is-eth";

import { useIsWithdrawal } from "./use-withdrawing";

export const useBuildPendingTx = () => {
  const deployment = useDeployment();
  const sender = useSender();
  const recipient = useRecipient();
  const fromToken = useSelectedToken();
  const toToken = useDestinationToken();
  const from = useFromChain();
  const to = useToChain();
  const isWithdrawal = useIsWithdrawal();

  return (
    confirmation: Confirmation,
    amount: bigint,
    receiveAmount: bigint,
    _provider: RouteProvider | undefined,
    duration: number
  ): Transaction | null => {
    if (
      !fromToken ||
      !toToken ||
      !from ||
      !to ||
      !sender ||
      !recipient ||
      !_provider
    ) {
      return null;
    }

    const metadata: AcrossBridgeMetadataDto | TokenDepositDto | EthDepositDto =
      _provider === RouteProvider.Across
        ? {
            type: "across-bridge",
            from: sender,
            to: recipient,
            data: {
              isEth: isEth(fromToken),
              inputAmount: amount.toString(),
              outputAmount: receiveAmount.toString(),
              inputTokenAddress: fromToken?.address ?? "",
              outputTokenAddress: toToken?.address ?? "",
            },
          }
        : isEth(toToken)
          ? {
              type: "eth-deposit",
              from: sender,
              to: recipient,
              data: {
                amount: amount.toString(),
                receiveAmount: receiveAmount.toString(),
              },
            }
          : {
              type: "token-deposit",
              from: sender,
              to: recipient,
              data: {
                amount: amount.toString(),
                receiveAmount: receiveAmount.toString(),
                l1TokenAddress: isWithdrawal
                  ? toToken.address
                  : fromToken.address,
                l2TokenAddress: isWithdrawal
                  ? fromToken.address
                  : toToken.address,
              },
            };

    const provider =
      _provider === RouteProvider.OptimismForcedWithdrawal
        ? RouteProvider.OptimismDeposit
        : _provider;

    // @ts-expect-error metadata stuff
    const tx: Transaction = {
      id: Math.random().toString(),
      amount: amount.toString(),
      send: confirmation,
      receive: undefined,
      refund: undefined,
      prove: undefined,
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
      deploymentId: deployment?.id ?? "",
      from: sender,
      to: recipient,
      recipient,
      sender,
      fromChainId: from.id,
      toChainId: to.id,
      provider,
      token: fromToken.address,
      receiveToken: toToken.address,
      receiveAmount: receiveAmount.toString(),
      l2TransactionHash: "",
      hyperlaneMessageId: "",
      duration,
      metadata,
      status:
        provider === RouteProvider.OptimismDeposit
          ? MessageStatus.UNCONFIRMED_L1_TO_L2_MESSAGE
          : MessageStatus.STATE_ROOT_NOT_PUBLISHED,
      type: routeProviderToTransactionType[provider],
    };

    if (_provider === RouteProvider.OptimismForcedWithdrawal) {
      const w: OptimismForcedWithdrawalBridge = {
        type: "forced-withdrawal",
        provider: _provider,
        deposit: tx as OptimismDepositBridge,
        id: tx.id,
      };

      return w;
    }

    return tx;
  };
};
