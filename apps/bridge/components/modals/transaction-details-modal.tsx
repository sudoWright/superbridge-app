import { DialogClose } from "@radix-ui/react-dialog";
import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useFinalisingTx } from "@/hooks/activity/use-finalising-tx";
import { useTxAmount } from "@/hooks/activity/use-tx-amount";
import { useTxAmountOutput } from "@/hooks/activity/use-tx-amount-output";
import { useTxDuration } from "@/hooks/activity/use-tx-duration";
import { useTxFromTo } from "@/hooks/activity/use-tx-from-to";
import { useTxProvider } from "@/hooks/activity/use-tx-provider";
import { useTxProviderExplorerLink } from "@/hooks/activity/use-tx-provider-explorer-link";
import { useTxRecipient } from "@/hooks/activity/use-tx-recipient";
import { useTxSender } from "@/hooks/activity/use-tx-sender";
import {
  useTxMultichainToken,
  useTxToken,
} from "@/hooks/activity/use-tx-token";
import { useHelpCenterLinkByProvider } from "@/hooks/help/use-help-center-link";
import { useProviderName } from "@/hooks/providers/use-provider-name";
import { useModal } from "@/hooks/use-modal";
import { useProgressRows } from "@/hooks/use-progress-rows";
import { isWaitStep } from "@/hooks/use-progress-rows/common";
import { useTransactions } from "@/hooks/use-transactions";
import { useTransformPeriodText } from "@/hooks/use-transform-period-text";
import { usePendingTransactions } from "@/state/pending-txs";
import { getPeriod } from "@/utils/get-period";
import { getInitiatingHash } from "@/utils/initiating-tx-hash";

import { BridgeInfo } from "../bridge-info";
import { IconArrowUpRight, IconEscapeHatch, IconHelp } from "../icons";
import { RouteProviderName } from "../route-provider-icon";
import { TokenIcon } from "../token-icon";
import { LineItem } from "../transaction-line-item";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

const useTransactionByInitiatingHash = (hash: string | undefined) => {
  const { transactions } = useTransactions();
  const pendingTransactions = usePendingTransactions.useTransactions();
  return (
    transactions.find((x) => getInitiatingHash(x) === hash) ||
    pendingTransactions.find((x) => getInitiatingHash(x) === hash)
  );
};

const Content = () => {
  const { t } = useTranslation();
  const modal = useModal("TransactionDetails");
  const tx = useTransactionByInitiatingHash(modal.data);

  const multichainToken = useTxMultichainToken(tx);
  const token = useTxToken(tx);

  const amount = useTxAmount(tx, token);
  const outputAmount = useTxAmountOutput(tx, token);
  const provider = useTxProvider(tx);
  const providerName = useProviderName(provider, null, null); // set null so we show LayerZero explorer
  const chains = useTxFromTo(tx);

  const recipient = useTxRecipient(tx);
  const sender = useTxSender(tx);
  const finalisingTx = useFinalisingTx(tx);

  const duration = useTxDuration(tx);

  const transformPeriodIntoText = useTransformPeriodText();

  const transferTime = transformPeriodIntoText(
    "transferTime",
    {},
    getPeriod((duration ?? 1) / 1000)
  );

  const rows = useProgressRows(tx ?? null);

  const helpCenterLink = useHelpCenterLinkByProvider(provider);
  const providerExplorerLink = useTxProviderExplorerLink(tx);

  return (
    <>
      <div className="flex justify-end items center p-4 pb-3.5 sticky top-0">
        <DialogClose asChild>
          <button className="rounded-full w-10 h-10 shrink-0 flex items-center justify-center bg-muted transition-opacity hover:scale-105 transition-all focus:outline-none disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className="fill-foreground w-3.5 h-3.5"
            >
              <path d="M0.562404 13.4244C-0.205637 12.6425 -0.187241 11.8653 0.617592 11.0697L4.68315 7.00411L0.617592 2.95695C-0.178043 2.14752 -0.205637 1.37028 0.589998 0.574646C1.38563 -0.220989 2.13528 -0.193394 2.95851 0.616038L7.01027 4.6678L11.062 0.629835C11.8577 -0.179597 12.6349 -0.193394 13.4167 0.574646C14.2124 1.37028 14.1848 2.16132 13.3891 2.97075L9.33738 7.00871L13.3891 11.0329C14.1986 11.8561 14.1986 12.6196 13.4167 13.4152C12.6349 14.197 11.8577 14.1832 11.0482 13.3876L7.01027 9.33583L2.95851 13.4014C2.14907 14.197 1.35804 14.2108 0.562404 13.429V13.4244Z" />
            </svg>
            <span className="sr-only">Close</span>
          </button>
        </DialogClose>
      </div>
      <div className="overflow-y-auto">
        <Tabs defaultValue="steps" className="flex h-full flex-col">
          <DialogHeader className="flex items-center gap-3 pt-0 pb-4">
            <TokenIcon token={token} className="h-12 w-12" />
            <DialogTitle className="flex flex-col gap-1.5 text-3xl text-center leading-none">
              Bridge {amount?.formatted} {token?.symbol} <br />
              <div className="flex gap-1 justify-center items-center">
                {provider === "OptimismForcedWithdrawal" && (
                  <div className="flex items-center gap-1">
                    <IconEscapeHatch className="w-6 h-6 shrink-0" />
                    <span className="text-xs text-muted-foreground leading-none">
                      Escape hatch
                    </span>
                  </div>
                )}
                {provider !== "OptimismForcedWithdrawal" && (
                  <span className="text-xs text-muted-foreground leading-none">
                    Via{" "}
                    <RouteProviderName
                      provider={provider}
                      token={multichainToken || null}
                      fromChainId={chains?.from.id || 0}
                      toChainId={chains?.to.id || 0}
                    />
                  </span>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>
          <div className="mx-auto">
            <TabsList>
              <TabsTrigger className="text-xs" value="steps">
                {t("transaction.steps")}
              </TabsTrigger>
              <TabsTrigger className="text-xs" value="info">
                {t("transaction.bridgeInfo")}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="steps">
            <div className="flex flex-col p-5 pt-2 gap-1">
              {rows?.map((item) => (
                <LineItem
                  key={isWaitStep(item) ? item.duration.toString() : item.label}
                  step={item}
                  tx={tx!}
                />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="info">
            <div className="p-5 pt-2">
              <BridgeInfo
                recipient={recipient}
                sender={sender}
                sentAmount={amount?.formatted ?? null}
                receivedAmount={outputAmount?.formatted ?? null}
                from={chains?.from ?? null}
                to={chains?.to ?? null}
                provider={provider}
                token={multichainToken ?? null}
                transferTime={transferTime}
              />
            </div>
          </TabsContent>

          <DialogFooter className="flex gap-2 items-center pt-2">
            {providerExplorerLink && (
              <Button asChild size={"xs"} variant={"outline"}>
                <Link
                  href={providerExplorerLink}
                  target="_blank"
                  // className="text-xs font-button text-center hover:underline flex gap-1 items-center"
                >
                  <span>View on {providerName} explorer</span>
                  <IconArrowUpRight className="w-2.5 h-2.5 ml-1.5 fill-foreground group-hover:fill-foreground" />
                </Link>
              </Button>
            )}

            {helpCenterLink && (
              <Button asChild size={"xs"} variant={"outline"}>
                <Link
                  href={helpCenterLink}
                  target="_blank"
                  // className="text-xs font-button text-center hover:underline"
                >
                  {t("general.needHelp")}
                  <IconHelp className="w-2.5 h-2.5 ml-1.5 fill-foreground group-hover:fill-foreground" />
                </Link>
              </Button>
            )}
          </DialogFooter>
        </Tabs>
      </div>
    </>
  );
};

export const TransactionDetailsModal = () => {
  const modal = useModal("TransactionDetails");

  return (
    <Dialog open={modal.isOpen} onOpenChange={modal.close}>
      <DialogContent hideCloseButton>
        <Content />
      </DialogContent>
    </Dialog>
  );
};
