import { useBridgeControllerGetStatus } from "../codegen";
import { useEvmAddress } from "./wallets/use-evm-address";

export const useStatusCheck = () => {
  const evmAddress = useEvmAddress();
  const query = useBridgeControllerGetStatus(evmAddress ?? "");
  return query.data?.data.value ?? false;
};
