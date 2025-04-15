import { useInjectedStore } from "@/state/injected";

export const useSignetHosts = () => {
  return useInjectedStore((s) => s.signetHosts);
};

export const useSignetChildren = () => {
  return useInjectedStore((s) => s.signetChildren);
};
