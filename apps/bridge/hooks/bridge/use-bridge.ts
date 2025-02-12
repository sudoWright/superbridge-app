import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction, VersionedTransaction } from "@solana/web3.js";
import { Address, Hex } from "viem";
import { useAccount, useSendTransaction, useWalletClient } from "wagmi";

import { bridgeControllerGetBridgeRoutesV2 } from "@/codegen/index";
import { isRouteQuote } from "@/utils/guards";

import { useEstimateFeesPerGas } from "../gas/use-estimate-fees-per-gas";
import { useBridgeRoutes } from "../routes/use-bridge-routes";
import { useSelectedBridgeRoute } from "../routes/use-selected-bridge-route";
import { useInitiatingChain } from "../use-initiating-chain-id";
import { useSwitchChain } from "../use-switch-chain";
import { useBridgeGasEstimateForRoute } from "./use-bridge-gas-estimate";

export const useBridgeEvm = () => {
  const account = useAccount();
  const wallet = useWalletClient();
  const switchChain = useSwitchChain();
  const selectedRoute = useSelectedBridgeRoute();
  const { sendTransactionAsync, isPending } = useSendTransaction();
  const initiatingChain = useInitiatingChain();
  const gasPriceParams = useEstimateFeesPerGas(initiatingChain);

  const route = isRouteQuote(selectedRoute?.data?.result)
    ? selectedRoute.data.result
    : undefined;
  const tx = route?.initiatingTransaction;

  const estimate = useBridgeGasEstimateForRoute(selectedRoute.data);

  const params: any = {
    ...gasPriceParams.data,
  };

  if (tx && estimate?.data) {
    params.data = tx.data as Hex;
    params.to = tx.to as Address;
    params.chainId = parseInt(tx.chainId);
    params.value = BigInt(tx.value);
    params.gas = BigInt(estimate.data);
  }

  return {
    write:
      !params.gas || !initiatingChain || !wallet.data
        ? undefined
        : async () => {
            if (
              !initiatingChain.solana &&
              (initiatingChain.id !== account.chainId ||
                initiatingChain.id !== wallet.data.chain.id)
            ) {
              await switchChain(initiatingChain);
            }
            return sendTransactionAsync(params);
          },
    isLoading: isPending,
    valid: !!tx && !!params.gas,
    gas: estimate,
  };
};

const useBridgeSolana = () => {
  const { connection } = useConnection();
  const { sendTransaction } = useWallet();
  const selectedRoute = useSelectedBridgeRoute();
  const routes = useBridgeRoutes();

  return {
    isLoading: false,
    valid: true,
    gas: 1,

    write: async () => {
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

      let tx: Transaction | VersionedTransaction | null = null;

      try {
        tx = Transaction.from(
          Buffer.from(
            refreshedRoute.result.initiatingTransaction.data,
            "base64"
          )
        );
      } catch {}
      try {
        tx = VersionedTransaction.deserialize(
          new Uint8Array(
            Buffer.from(
              refreshedRoute.result.initiatingTransaction.data,
              "base64"
            )
          )
        );
      } catch {}

      if (!tx) {
        throw new Error("Invalid transaction");
      }

      const signature = await sendTransaction(tx, connection, {
        minContextSlot,
        preflightCommitment: "confirmed",
        skipPreflight: true,
      });

      return {
        blockhash,
        lastValidBlockHeight,
        signature,
      };
    },
  };
};

export const useBridge = () => {
  const evm = useBridgeEvm();
  const sol = useBridgeSolana();

  const initiatingChain = useInitiatingChain();

  return initiatingChain?.solana ? sol : evm;
};
