import { withRetry } from "viem";

import { useToast } from "@/components/ui/use-toast";
import { useRelayDomains } from "@/hooks/relay/use-relay-domains";
import { useChains } from "@/hooks/use-chains";

export const useNotifyRelayApi = () => {
  const relayDomains = useRelayDomains();
  const { toast } = useToast();
  const chains = useChains();

  return (chainId: number | null, hash: string) => {
    const chain = chains.find((c) => c.id === chainId);
    const domain = relayDomains.find((d) => d.chainId === chain?.id);
    if (!domain || !chain) {
      return;
    }

    withRetry(
      () =>
        fetch(
          chain?.testnet
            ? "https://api.testnets.relay.link/transactions/index"
            : "https://api.relay.link/transactions/index",
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              chainId: domain.relayChainId.toString(),
              txHash: hash,
            }),
          }
        ),
      {
        retryCount: 3,
        delay: 500,
      }
    ).catch(() => {
      toast({
        title: "Unable to notify Relay API",
        description:
          "This transaction might not show in your activity history. Please reach out to Superbridge support for more information",
      });
    });
  };
};
