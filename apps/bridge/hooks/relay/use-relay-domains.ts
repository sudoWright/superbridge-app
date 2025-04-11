import { useInjectedStore } from "@/state/injected";

export const useRelayDomains = () => {
  return useInjectedStore((s) => s.relayDomains);
};
