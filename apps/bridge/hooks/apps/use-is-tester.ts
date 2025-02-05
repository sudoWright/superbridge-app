import { useId } from "../use-metadata";

export const useIsTester = () => {
  return (
    useId() === "c3322e59-271c-4ac1-a64f-a02bc8be9cbb.bridges.rollbridge.app"
  );
};
