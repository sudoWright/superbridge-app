import { useWallet } from "@solana/wallet-adapter-react";
import { useState } from "react";
import { useAccount } from "wagmi";

import {
  useIsContractAccount,
  useIsSmartWallet,
  useSupportsSendCalls,
} from "@/hooks/use-is-contract-account";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";

export const DevFloatingInfo = () => {
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();
  const { wallet: svmWallet } = useWallet();
  const [isVisible, setIsVisible] = useState(true);

  const evmAccount = useAccount();
  const isContractAccount = useIsContractAccount();
  const isSmartWallet = useIsSmartWallet();
  const supports7702Batching = useSupportsSendCalls();

  if (process.env["NODE_ENV"] !== "development" || !isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 font-mono">
      <div className="relative bg-gray-900 border border-green-500/20 rounded-lg p-4 shadow-lg max-w-xs">
        {/* Dotted border effect */}
        <div className="absolute inset-0 border border-dashed border-green-500/30 rounded-lg pointer-events-none" />

        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm text-green-400  flex items-center">
            <span className="mr-2">❯</span> Development
          </h2>
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-green-400 transition-colors"
          >
            <span className="text-xs">×</span>
          </button>
        </div>

        <div className="space-y-4">
          {/* EVM Section */}
          <div className="space-y-2">
            <h3 className="text-xs text-green-400 flex items-center">
              <span className="mr-2">❯</span> EVM Wallet
            </h3>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Wallet:</span>
                <span className="text-green-300">
                  {evmAccount.connector?.name ?? "Unknown"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Address:</span>
                <span className="ml-2 text-green-300">
                  {evmAddress?.slice(0, 6)}...{evmAddress?.slice(-4)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Chain:</span>
                <span className="text-green-300">
                  {evmAccount.chain?.name ?? "Not supported"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Contract Account:</span>
                <span
                  className={
                    isContractAccount ? "text-green-400" : "text-red-400"
                  }
                >
                  {isContractAccount ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Smart Wallet:</span>
                <span
                  className={isSmartWallet ? "text-green-400" : "text-red-400"}
                >
                  {isSmartWallet ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">7702 Batching:</span>
                <span
                  className={
                    supports7702Batching ? "text-green-400" : "text-red-400"
                  }
                >
                  {supports7702Batching ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </div>

          {/* SVM Section */}
          <div className="space-y-2">
            <h3 className="text-xs text-green-400 flex items-center">
              <span className="mr-2">❯</span> SVM Wallet
            </h3>
            <div className="text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Wallet:</span>
                <span className="text-green-300">
                  {svmWallet?.adapter.name ?? "Unknown"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Address:</span>
                <span className="ml-2 text-green-300">
                  {svmAddress?.slice(0, 6)}...{svmAddress?.slice(-4)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
