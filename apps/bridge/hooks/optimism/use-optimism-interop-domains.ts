import { useInjectedStore } from "@/state/injected";

export const useOptimismInteropDomains = () => {
  return useInjectedStore((s) => s.opInteropDomains);
};
