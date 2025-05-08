import { useEffect } from "react";
import { useAccountEffect } from "wagmi";

import { useConfigState } from "@/state/config";
import { useLocalTransactions } from "@/state/local-txs";
import { isMainnet, isOptimism } from "@/utils/deployments/is-mainnet";

import { useInitialiseBridgeState } from "../bridge/use-initialise-bridge-state";
import { useDeployment } from "../deployments/use-deployment";
import { useActivityEffects } from "../use-activity-effects";
import { useInitialiseQueryParams } from "./use-initialise-query-params";

export const useInitialise = () => {
  const deployment = useDeployment();
  const setEasyMode = useConfigState.useSetEasyMode();
  const setForceViaL1 = useConfigState.useSetForceViaL1();
  const clearPendingTransactionsStorage = useLocalTransactions.useLogout();

  useActivityEffects();
  useInitialiseQueryParams();
  useInitialiseBridgeState();

  useAccountEffect({
    onDisconnect: () => {
      clearPendingTransactionsStorage();
    },
  });

  // reset settings when changing deployment
  useEffect(() => {
    if (!deployment) {
      setEasyMode(false);
      setForceViaL1(false);
      return;
    }

    if (!isMainnet(deployment)) {
      setEasyMode(false);
      return;
    }

    if (!isOptimism(deployment)) {
      setForceViaL1(false);
      return;
    }
  }, [deployment]);
};
