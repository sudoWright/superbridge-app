import { RouteProvider } from "@/codegen/model";
import { Transaction } from "@/types/transaction";
import {
  isAcrossBridge,
  isArbitrumDeposit,
  isArbitrumWithdrawal,
  isCcipBridge,
  isCctpBridge,
  isCctpV2Bridge,
  isEcoBridge,
  isLzBridge,
  isOpInteropBridge,
  isOptimismDeposit,
  isOptimismForcedWithdrawal,
  isOptimismWithdrawal,
  isRelayBridge,
  isSignetDeposit,
} from "@/utils/guards";

export const useTxProvider = (tx: Transaction | undefined | null) => {
  if (!tx) return null;
  if (isArbitrumDeposit(tx)) return RouteProvider.ArbitrumDeposit;
  if (isArbitrumWithdrawal(tx)) return RouteProvider.ArbitrumWithdrawal;
  if (isOptimismDeposit(tx)) return RouteProvider.OptimismDeposit;
  if (isOptimismWithdrawal(tx)) return RouteProvider.OptimismWithdrawal;
  if (isOptimismForcedWithdrawal(tx))
    return RouteProvider.OptimismForcedWithdrawal;
  if (isOpInteropBridge(tx)) return RouteProvider.OptimismInterop;
  if (isAcrossBridge(tx)) return RouteProvider.Across;
  if (isCctpBridge(tx)) return RouteProvider.Cctp;
  if (isCctpV2Bridge(tx)) return RouteProvider.Cctp;
  if (isLzBridge(tx)) return RouteProvider.Lz;
  if (isCcipBridge(tx)) return RouteProvider.Ccip;
  if (isEcoBridge(tx)) return RouteProvider.Eco;
  if (isRelayBridge(tx)) return RouteProvider.Relay;
  if (isSignetDeposit(tx)) return RouteProvider.Signet;
  return RouteProvider.Hyperlane;
};
