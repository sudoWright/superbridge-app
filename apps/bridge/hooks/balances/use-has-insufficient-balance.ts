import { useSelectedToken } from "../tokens";
import { useWeiAmount } from "../use-wei-amount";
import { useTokenBalance } from "./use-token-balance";

export const useHasInsufficientBalance = () => {
  const token = useSelectedToken();
  const tokenBalance = useTokenBalance(token);
  const weiAmount = useWeiAmount();

  return !tokenBalance.isLoading && weiAmount > tokenBalance.data;
};
