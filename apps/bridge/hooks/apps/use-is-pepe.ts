import { useId } from "../use-metadata";

export const useIsPepe1 = () => {
  return useId() === "7f12d692-7c6a-46f9-8a4b-fe89f3ff5285";
};

export const useIsPepe2 = () => {
  return useId() === "c7ac5087-f198-4a96-b786-e0719fe6ab45";
};

export const useIsPepe = () => {
  const isPepe1 = useIsPepe1();
  const isPepe2 = useIsPepe2();

  return isPepe1 || isPepe2;
};
