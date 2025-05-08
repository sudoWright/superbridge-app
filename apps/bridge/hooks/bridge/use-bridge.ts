import { useConnection } from "@solana/wallet-adapter-react";
import { isPresent } from "ts-is-present";
import { Address, Hex } from "viem";
import { useAccount, useWalletClient } from "wagmi";

import { bridgeControllerGetBridgeRoutesV2 } from "@/codegen/index";
import { RouteProvider } from "@/codegen/model";
import { isRouteQuote } from "@/utils/guards";

import { useApproveGasTokenTx } from "../approvals/use-approve-gas-token-tx";
import { useApproveTx } from "../approvals/use-approve-tx";
import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useBridgeRoutes } from "../routes/use-bridge-routes";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useFromChain } from "../use-chain";
import { useInitiatingChain } from "../use-initiating-chain-id";
import { useSupportsSendCalls } from "../use-is-contract-account";
import {
  useSubmitTransactionEvm,
  useSubmitTransactionSvm,
} from "../use-submit-transaction";
import { useSwitchChain } from "../use-switch-chain";
import { useBridgeGasEstimateForRoute } from "./use-bridge-gas-estimate";

export const useBridgeEvm = () => {
  const account = useAccount();
  const wallet = useWalletClient();
  const switchChain = useSwitchChain();
  const selectedRoute = useSelectedBridgeRoute();
  const initiatingChain = useInitiatingChain();
  const gasPriceParams = useEstimateFeesPerGas(initiatingChain);
  const approveTx = useApproveTx(selectedRoute.data);
  const approveGasTokenTx = useApproveGasTokenTx(selectedRoute.data);

  const submitTransaction = useSubmitTransactionEvm(initiatingChain);

  const route = isRouteQuote(selectedRoute?.data?.result)
    ? selectedRoute.data.result
    : undefined;
  const tx = route?.initiatingTransaction;

  const estimate = useBridgeGasEstimateForRoute(selectedRoute.data);

  const params: any = {
    ...gasPriceParams.data,
  };

  const supportsSendCalls = useSupportsSendCalls();

  if (tx && estimate?.data) {
    params.data = tx.data as Hex;
    params.to = tx.to as Address;
    params.chainId = parseInt(tx.chainId);
    params.value = BigInt(tx.value);
    params.gas = BigInt(estimate.data);
  }

  return async () => {
    if (!params.gas || !initiatingChain || !wallet.data) {
      return;
    }

    if (
      !initiatingChain.solana &&
      (initiatingChain.id !== account.chainId ||
        initiatingChain.id !== wallet.data.chain.id)
    ) {
      await switchChain(initiatingChain);
    }

    const calls = [approveGasTokenTx, approveTx, params].filter(isPresent);

    if (
      supportsSendCalls &&
      calls.length > 1 &&
      selectedRoute.data?.id !== RouteProvider.OptimismForcedWithdrawal
    ) {
      return submitTransaction(calls);
    }

    return submitTransaction(params);
  };
};

const useBridgeSolana = () => {
  const { connection } = useConnection();
  const selectedRoute = useSelectedBridgeRoute();
  const routes = useBridgeRoutes();
  const from = useFromChain();

  const submitTransactionSvm = useSubmitTransactionSvm(from);

  return async () => {
    if (!isRouteQuote(selectedRoute.data?.result) || !routes.data?.request) {
      throw new Error("No selected route");
    }

    const [
      refreshedRoutes,
      {
        context: { slot: minContextSlot },
        value: { blockhash, lastValidBlockHeight },
      },
    ] = await Promise.all([
      bridgeControllerGetBridgeRoutesV2(routes.data?.request),
      connection.getLatestBlockhashAndContext("confirmed"),
    ]);

    const refreshedRoute = refreshedRoutes.data.results.find(
      (x) => x.id === selectedRoute.data?.id
    );
    if (!isRouteQuote(refreshedRoute?.result)) {
      throw new Error("Unable to refresh quote");
    }

    return submitTransactionSvm(
      refreshedRoute.result.initiatingTransaction.data
    );
  };
};

export const useBridge = () => {
  const evm = useBridgeEvm();
  const sol = useBridgeSolana();

  const initiatingChain = useInitiatingChain();

  return initiatingChain?.solana ? sol : evm;
};
