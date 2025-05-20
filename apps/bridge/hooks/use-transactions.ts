import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { bridgeControllerGetActivityV5 } from "@/codegen";
import { ActivityV5Dto } from "@/codegen/model";
import { useActivityFiltersState } from "@/state/activity-filters";
import { Transaction } from "@/types/transaction";

import { useAcrossDomains } from "./across/use-across-domains";
import { useCcipDomains } from "./ccip/use-ccip-domains";
import { useCctpDomains } from "./cctp/use-cctp-domains";
import { useDeployments } from "./deployments/use-deployments";
import { useEcoDomains } from "./eco/use-eco-domains";
import { useHyperlaneActivityRequest } from "./hyperlane/use-hyperlane-activity-request";
import { useLzActivityRequest } from "./lz/use-lz-activity-request";
import { useOptimismInteropDomains } from "./optimism/use-optimism-interop-domains";
import { useRelayDomains } from "./relay/use-relay-domains";
import { useSignetChildren, useSignetHosts } from "./signet/use-signet-hosts";
import { useId } from "./use-metadata";
import { useEvmAddress } from "./wallets/use-evm-address";
import { useSvmAddress } from "./wallets/use-svm-address";

export const useTransactions = () => {
  const id = useId();
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();
  const deployments = useDeployments();
  const hyperlane = useHyperlaneActivityRequest();
  const lz = useLzActivityRequest();
  const acrossDomains = useAcrossDomains();
  const cctpDomains = useCctpDomains();
  const ccipDomains = useCcipDomains();
  const opInteropDomains = useOptimismInteropDomains();
  const ecoDomains = useEcoDomains();
  const relayDomains = useRelayDomains();
  const signetHosts = useSignetHosts();
  const signetChildren = useSignetChildren();

  const fromFilter = useActivityFiltersState.useFromChainId();
  const toFilter = useActivityFiltersState.useToChainId();
  const statusFilter = useActivityFiltersState.useStatus();

  const {
    data,
    isLoading,
    isFetchingNextPage,
    isFetching,
    isError,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "activity",
      evmAddress,
      svmAddress,
      deployments.map((x) => x.id),
      acrossDomains.map((x) => x.id),
      cctpDomains.map((x) => x.id),
      ccipDomains.map((x) => x.id),
      relayDomains.map((x) => x.id),
      signetHosts.map((x) => x.id),
      signetChildren.map((x) => x.id),
      hyperlane.mailboxIds,
      hyperlane.routers,
      lz.domainIds,
      lz.adapters,
      opInteropDomains.map((x) => x.id),
      fromFilter,
      toFilter,
      statusFilter,
    ],
    queryFn: async ({ pageParam }) => {
      if (!evmAddress && !svmAddress) {
        return {
          actionRequiredCount: 0,
          inProgressCount: 0,
          total: 0,
          transactions: [] as ActivityV5Dto["transactions"],
          hasWithdrawalReadyToFinalize: null,
          recipients: [],
        };
      }

      return await bridgeControllerGetActivityV5({
        id,
        evmAddress,
        svmAddress,
        acrossDomains: acrossDomains.map((x) => x.id),
        cctpDomains: cctpDomains.map((x) => x.id),
        ccipDomains: ccipDomains.map((x) => x.id),
        deploymentIds: deployments.map((d) => d.id),
        opInteropDomains: opInteropDomains.map((x) => x.id),
        ecoDomains: ecoDomains.map((x) => x.id),
        relayChainIds: relayDomains.map((x) => x.relayChainId),
        signetHosts: signetHosts.map((x) => x.id),
        signetChildren: signetChildren.map((x) => x.id),
        hyperlane,
        lz,
        cursor: pageParam || null,

        filters: {
          fromChainId: fromFilter || undefined,
          toChainId: toFilter || undefined,
          status: statusFilter || undefined,
        },
      }).then((x) => x.data);
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage?.transactions?.[lastPage.transactions.length - 1]?.id,
    enabled: !!(evmAddress || svmAddress),
    refetchInterval: 10_000,
  });

  return {
    transactions: useMemo(() => {
      return (data?.pages.flatMap((p) => p.transactions) ??
        []) as Transaction[];
      // const txs = [
      //   // ...(process.env.NODE_ENV === "development" ? MOCK_TRANSACTIONS : []),
      //   ...(data?.pages.flatMap((p) => p.transactions) ?? []),
      // ];
      // return txs;
    }, [data?.pages]),
    isLoading,
    isFetchingNextPage,
    isFetching,
    isError,
    fetchNextPage,
    total: data?.pages?.[0].total ?? 0,
    actionRequiredCount: data?.pages?.[0].actionRequiredCount ?? 0,
    inProgressCount: data?.pages?.[0].inProgressCount ?? 0,
    hasWithdrawalReadyToFinalize:
      data?.pages?.[0]?.hasWithdrawalReadyToFinalize ?? null,
    recipients: data?.pages?.[0]?.recipients ?? [],
  };
};
