import { useInjectedStore } from "@/state/injected";

export const useEcoDomains = () => {
  return useInjectedStore((s) => s.ecoDomains);
};
