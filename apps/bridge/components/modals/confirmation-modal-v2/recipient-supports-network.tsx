import { useState } from "react";
import { useTranslation } from "react-i18next";

import { IconAddCircle, IconExcamation } from "@/components/icons";
import { NetworkIcon } from "@/components/network-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRecipient } from "@/hooks/recipient/use-recipient";
import { useToChain } from "@/hooks/use-chain";
import { useModal } from "@/hooks/use-modal";
import { useEvmAddress } from "@/hooks/wallets/use-evm-address";
import { useSvmAddress } from "@/hooks/wallets/use-svm-address";
import { isAddressEqual } from "@/utils/is-address-equal";

export function RecipientSupportsNetwork({ onNext }: { onNext: () => void }) {
  const to = useToChain();
  const recipient = useRecipient();
  const svmAddress = useSvmAddress();
  const evmAddress = useEvmAddress();
  const { t } = useTranslation();
  const [checkbox, setCheckbox] = useState(false);
  const addNetworkModal = useModal("AddNetwork");

  const isTransferringToOwnWallet =
    isAddressEqual(to, recipient, to, evmAddress) ||
    isAddressEqual(to, recipient, to, svmAddress);

  return (
    <div>
      <DialogHeader className="items-center p-6 md:p-8">
        <div className="relative">
          <NetworkIcon chain={to} className="h-24 w-24 rounded-2xl mb-4" />
          <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3">
            <div className="bg-primary px-4 py-2 rounded-full origin-center animate-confirmation-wiggle">
              <IconExcamation className="w-6 h-6 fill-primary-foreground" />
            </div>
          </div>
        </div>
        <DialogTitle className="text-xl text-center">
          {t("confirmationModal.recipientSupportsNetwork.title", {
            to: to?.name,
          })}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          {t("confirmationModal.recipientSupportsNetwork.description", {
            to: to?.name,
          })}
        </DialogDescription>
        <div className="flex gap-1 flex-wrap justify-center mt-3">
          <Button
            size={"xs"}
            className="flex gap-1 leading-none"
            onClick={() => {
              if (!to) return;
              addNetworkModal.open(to.id.toString());
            }}
          >
            <IconAddCircle className="fill-primary-foreground w-3.5 h-3.5 -translate-x-0.5" />
            Add network
          </Button>
          <Button
            asChild
            size={"xs"}
            variant={"secondary"}
            className="leading-none"
          >
            <a
              href="https://help.superbridge.app/en/articles/10502983-does-my-wallet-support-network-xxx"
              target="_blank"
            >
              {t("general.learnMore")}
            </a>
          </Button>
        </div>
      </DialogHeader>
      <div className="px-6 md:px-8 flex flex-col items-center justify-center gap-2">
        <div className="flex gap-2 items-center text-xs bg-muted p-4 pr-2 w-full rounded-lg">
          <Checkbox
            id="addressCheck"
            checked={checkbox}
            onCheckedChange={(e) => setCheckbox(e as boolean)}
          />
          <label htmlFor="addressCheck" className="text-xs text-foreground">
            <span className="block">
              {isTransferringToOwnWallet
                ? t(
                    "confirmationModal.recipientSupportsNetwork.checkboxOwnWallet",
                    {
                      to: to?.name,
                    }
                  )
                : t(
                    "confirmationModal.recipientSupportsNetwork.checkboxNotOwnWallet",
                    {
                      to: to?.name,
                    }
                  )}
            </span>

            <span className="block break-all text-muted-foreground text-[11px] sm:text-xs">
              {recipient}
            </span>
          </label>
        </div>
      </div>
      <DialogFooter className="pt-4">
        <Button disabled={!checkbox} onClick={onNext}>
          {!checkbox ? t("buttons.completeCheck") : t("buttons.continue")}
        </Button>
      </DialogFooter>
    </div>
  );
}
