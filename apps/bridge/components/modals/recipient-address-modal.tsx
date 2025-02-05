import clsx from "clsx";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";
import { useDebounce } from "use-debounce";
import { Address } from "viem";

import { Input } from "@/components/ui/input";
import { getTxRecipient } from "@/hooks/activity/use-tx-recipient";
import { useAddressProfile } from "@/hooks/profiles/use-address-profile";
import {
  useChainWithRecipientAddressRestriction,
  useRouteHasRecipientAddressRestriction,
} from "@/hooks/recipient/use-has-recipient-address-restriction";
import { useRecipient, useSender } from "@/hooks/recipient/use-recipient";
import { useAddressIsERC20 } from "@/hooks/recipient/use-recipient-is-erc20";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useIsContractAccount } from "@/hooks/use-is-contract-account";
import { useModal } from "@/hooks/use-modal";
import { useTransactions } from "@/hooks/use-transactions";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";
import { useConfigState } from "@/state/config";
import { isAddressEqual } from "@/utils/is-address-equal";
import { isValidAddress } from "@/utils/is-valid-address";

import {
  IconAlert,
  IconCheckCircle,
  IconCloseCircle,
  IconSpinner,
} from "../icons";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface ProfileProps {
  name: string | null;
  address: string | null;
  avatar: string | null;
}

const Profile = ({
  data,
  showName,
}: {
  data: ProfileProps | null;
  showName: boolean;
}) => {
  if (!data?.address) {
    return null;
  }

  if (showName && !data.name) {
    return null;
  }

  return (
    <div
      className={clsx(
        "flex items-center space-x-1 px-2 py-1 bg-muted rounded-full",
        data.avatar && "pr-1"
      )}
    >
      <div className="text-xs">
        {showName
          ? data.name
          : data.address.slice(0, 5) +
            "..." +
            data.address.slice(data.address.length - 5)}
      </div>
      {data.avatar && (
        <img src={data.avatar} alt="avatar" className="rounded-full h-4 w-4" />
      )}
    </div>
  );
};

export const RecipientAddressModal = () => {
  const fromChain = useFromChain();
  const toChain = useToChain();
  const isContractAccount = useIsContractAccount();
  const evmAddress = useEvmAddress();
  const svmAddress = useSvmAddress();
  const modal = useModal("RecipientAddress");
  const sender = useSender();
  const recipient = useRecipient();

  const [input, setInput] = useState("");

  const hasRecipientAddressRestriction =
    useRouteHasRecipientAddressRestriction();
  const chainWithRecipientAddressRestriction =
    useChainWithRecipientAddressRestriction();

  useEffect(() => {
    if (recipient) {
      setInput(recipient);
    } else {
      setInput("");
    }
  }, [recipient, modal.isOpen]);

  const [debouncedInput] = useDebounce(input, 750);
  const recipientIsERC20 = useAddressIsERC20(debouncedInput);

  const profile = useAddressProfile(toChain, debouncedInput);

  const setRecipientAddress = useConfigState.useSetRecipientAddress();
  const transactions = useTransactions();
  const { t } = useTranslation();

  const onSave = async () => {
    const addr = profile.data?.address ?? debouncedInput;

    if (recipientIsERC20 || !isValidAddress(toChain, addr)) {
      return;
    }

    setRecipientAddress(addr);

    modal.close();
  };

  return (
    <>
      <Dialog open={modal.isOpen} onOpenChange={modal.close}>
        <DialogContent
          onOpenAutoFocus={(event: Event) => event.preventDefault()}
        >
          <DialogHeader className="border-b border-muted">
            <DialogTitle>{t("recipient.bridgeDestination")}</DialogTitle>
          </DialogHeader>

          <div className="p-6">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm">
                    {t("recipient.toAddress")}
                  </h3>
                  <Profile
                    data={profile.data ?? null}
                    showName={!debouncedInput.endsWith(".eth")}
                  />
                </div>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex items-center justify-between">
                  {match({
                    transactions,
                    debouncedInput,
                    profile: profile.data,
                    isFetching: profile.isFetching,
                    isValidAddress: isValidAddress(
                      toChain,
                      profile.data?.address || debouncedInput
                    ),
                    isContractAccount,
                    sender,
                    recipientIsERC20,
                  })
                    .with({ isFetching: true }, () => (
                      <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border">
                        <IconSpinner className="w-3.5 h-3.5 text-foreground" />
                        <span className="text-xs leading-none text-muted-foreground">
                          {t("recipient.checkingAddress")}
                        </span>
                      </div>
                    ))
                    .with({ recipientIsERC20: true }, () => (
                      <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border border-red-500">
                        <IconCloseCircle className="w-3.5 h-3.5 fill-red-500" />
                        <span className="text-xs leading-none text-red-500">
                          {t("recipient.invalidAddress")} (token contract)
                        </span>
                      </div>
                    ))
                    .with({ debouncedInput: "" }, () => (
                      <div className="inline-flex" />
                    ))
                    .with({ isValidAddress: false }, () => (
                      <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border border-red-500">
                        <IconCloseCircle className="w-3.5 h-3.5 fill-red-500" />
                        <span className="text-xs leading-none text-red-500">
                          {t("recipient.invalidAddress")}
                        </span>
                      </div>
                    ))
                    .with({ transactions: { isLoading: true } }, () => (
                      <div className="inline-flex" />
                    ))
                    .when(
                      (x) =>
                        x.isContractAccount === false &&
                        !!x.profile?.address &&
                        (isAddressEqual(
                          toChain,
                          x.profile.address,
                          toChain,
                          svmAddress
                        ) ||
                          isAddressEqual(
                            fromChain,
                            x.profile?.address,
                            toChain,
                            evmAddress
                          )),
                      () => (
                        <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border">
                          <IconCheckCircle className="w-3.5 h-3.5 fill-primary" />
                          <span className="text-xs leading-none text-foreground">
                            {t("recipient.yourChainAddress", {
                              chain: toChain?.name,
                            })}
                          </span>
                        </div>
                      )
                    )
                    .when(
                      (x) =>
                        x.isContractAccount === true &&
                        !!x.profile?.address &&
                        !!sender &&
                        isAddressEqual(
                          fromChain,
                          sender,
                          toChain,
                          x.profile.address
                        ),
                      () => (
                        <div className="flex flex-col rounded-lg border ">
                          <div className="flex items-center gap-2 p-2">
                            <IconAlert className="w-4 h-4 fill-primary" />
                            <h3 className="text-xs leading-none text-foreground font-heading">
                              This looks like a smart contract wallet
                            </h3>
                          </div>
                          <div className="border-t p-2">
                            <p className="text-xs leading-none text-foreground leading-normal">
                              By clicking Save, you are confirming your smart
                              contract wallet is supported on {toChain?.name}
                            </p>
                          </div>
                        </div>
                      )
                    )
                    .with(
                      { transactions: { isLoading: false, isError: false } },
                      ({ transactions, profile }) => {
                        const count = transactions.transactions.reduce(
                          (accum, tx) => {
                            const recipient = getTxRecipient(tx, toChain);
                            if (!recipient) {
                              return accum;
                            }

                            if (
                              profile?.address &&
                              isAddressEqual(
                                fromChain,
                                profile.address as Address,
                                toChain,
                                recipient
                              )
                            ) {
                              return accum + 1;
                            }

                            return accum;
                          },
                          0
                        );

                        if (count === 1) {
                          return (
                            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full border">
                              <IconCheckCircle className="w-3.5 h-3.5 fill-primary" />
                              <span className="text-xs leading-none text-foreground">
                                {t("recipient.usedBefore")}
                              </span>
                            </div>
                          );
                        }

                        if (count > 1) {
                          return (
                            <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border">
                              <IconCheckCircle className="w-3.5 h-3.5 fill-primary" />
                              <span className="text-xs leading-none text-foreground">
                                {t("recipient.usedBeforeMultiple", { count })}
                              </span>
                            </div>
                          );
                        }

                        return (
                          <div className="inline-flex items-center gap-1 pl-2 pr-3 py-2 rounded-full border">
                            <IconAlert className="w-3.5 h-3.5" />
                            <span className="text-xs leading-none text-foreground">
                              {t("recipient.newAddress")}
                            </span>
                          </div>
                        );
                      }
                    )
                    .otherwise(() => (
                      <div className="inline-flex w-10 h-10 bg-blue-500" />
                    ))}

                  {!isContractAccount &&
                    !!toChain &&
                    ((toChain.solana ? !!svmAddress : false) ||
                      (!toChain?.solana ? !!evmAddress : false)) && (
                      <Button
                        size={"xs"}
                        variant={"outline"}
                        onClick={() =>
                          setInput(toChain?.solana ? svmAddress! : evmAddress!)
                        }
                      >
                        {t("buttons.reset")}
                      </Button>
                    )}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="pt-0">
            {hasRecipientAddressRestriction && (
              <div className="items-center gap-1 py-3 px-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
                <h3 className="text-foreground font-heading text-xs">
                  {t("recipient.pleaseNote")}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {t("recipient.sameAddressRequirement", {
                    chain: chainWithRecipientAddressRestriction?.name,
                  })}
                </p>
              </div>
            )}
            <Button disabled={profile.isFetching} onClick={onSave}>
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
