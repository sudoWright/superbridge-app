import { useState } from "react";
import { Address, Chain, Hex } from "viem";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";

import { ChainDto, TransactionDto } from "@/codegen/model";

import { bridgeControllerGetGasEstimate } from "../codegen";
import { useEstimateFeesPerGas } from "./gas/use-estimate-fees-per-gas";
import { useHost } from "./use-metadata";
import { useSubmitTransactionEvm } from "./use-submit-transaction";
import { useSwitchChain } from "./use-switch-chain";

export function useSendTransactionDto(
  chain: ChainDto | null | undefined,
  getTransactionDto: () => Promise<TransactionDto>
) {
  const host = useHost();
  const account = useAccount();
  const wallet = useWalletClient({ chainId: chain?.id });
  const client = usePublicClient({ chainId: chain?.id });
  const switchChain = useSwitchChain();
  const fees = useEstimateFeesPerGas(chain);

  const submitTransaction = useSubmitTransactionEvm(chain);

  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!account.address || !wallet.data || !client || !chain) {
      return;
    }

    if (account.chainId !== chain.id || wallet.data.chain.id !== chain.id) {
      await switchChain(chain);
    }

    try {
      setLoading(true);

      const result = await getTransactionDto();

      const to = result.to as Address;
      const data = result.data as Hex;

      const gas = await bridgeControllerGetGasEstimate({
        domain: host,
        from: account.address,
        transactions: [result],
      }).then((x) => BigInt(x.data.estimates[0].limit));

      return await submitTransaction({
        to,
        data,
        chain: chain as unknown as Chain,
        gas,
        ...(fees.data?.gasPrice
          ? {
              gasPrice: fees.data?.gasPrice,
            }
          : {
              maxFeePerGas: fees.data?.maxFeePerGas,
              maxPriorityFeePerGas: fees.data?.maxPriorityFeePerGas,
            }),
        value: BigInt(result.value ?? "0"),
      });
    } catch (e: any) {
      if (
        e.message.includes("rejected the request") ||
        e.message.includes("denied transaction signature")
      ) {
        // no error
      } else {
        console.log(e);
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    onSubmit,
    loading,
  };
}
