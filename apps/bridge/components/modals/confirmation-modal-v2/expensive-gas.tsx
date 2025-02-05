import { useTranslation } from "react-i18next";

import { IconExcamation, IconSimpleGas, IconVia } from "@/components/icons";
import { TokenIcon } from "@/components/token-icon";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { currencySymbolMap } from "@/constants/currency-symbol-map";
import { useCancelBridge } from "@/hooks/bridge/use-cancel-bridge";
import { useEstimateTotalNetworkFees } from "@/hooks/gas/use-total-network-fees";
import { useNativeToken } from "@/hooks/tokens/use-native-token";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useTokenPrice } from "@/hooks/use-prices";
import { useConfigState } from "@/state/config";
import { useSettingsState } from "@/state/settings";
import { formatDecimals } from "@/utils/format-decimals";

export const ExpensiveGasModal = ({ onNext }: { onNext: () => void }) => {
  const onCancel = useCancelBridge();

  const { t } = useTranslation();
  const token = useSelectedToken();

  const totalGasCosts = useEstimateTotalNetworkFees();

  const usdPrice = useTokenPrice(token);
  const nativeToken = useNativeToken();

  const rawAmount = parseFloat(useConfigState.useRawAmount()) || 0;
  const currency = useSettingsState.useCurrency();

  const tokenFiatAmount = usdPrice
    ? `${currencySymbolMap[currency]}${formatDecimals(rawAmount * usdPrice)}`
    : undefined;

  const fees = `${currencySymbolMap[currency]}${totalGasCosts.data?.toLocaleString(
    "en"
  )} `;

  return (
    <div>
      <DialogHeader className="items-center p-6 md:p-8 pb-4 md:pb-4">
        <div className="bg-primary px-8 py-4 rounded-full mb-4">
          <IconExcamation className="w-6 h-6 fill-primary-foreground" />
        </div>

        <DialogTitle className="text-xl text-center">
          {t("confirmationModal.expensiveGas.title")}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          {t("confirmationModal.expensiveGas.description")}
        </DialogDescription>
        <Button asChild size={"xs"} variant={"secondary"} className="mt-2">
          <a href="https://help.superbridge.app" target="_blank">
            {t("general.learnMore")}
          </a>
        </Button>
      </DialogHeader>
      <div className="px-6 md:px-8 flex flex-col items-center justify-center gap-2">
        <div className="flex flex-col rounded-xl w-full border">
          <div className="flex items-center justify-between border-b p-4">
            <div className="flex items-center gap-2">
              <IconVia className="h-5 w-5 fill-foreground" />
              <span className="font-heading text-sm ">
                {t("general.bridgeAmount")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">{tokenFiatAmount}</span>
              <TokenIcon token={token} className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <IconSimpleGas className="h-5 w-5 fill-foreground" />
              <span className="font-heading text-sm ">
                Gas <span className="text-muted-foreground">(estimated)</span>
              </span>
            </div>
            <div className="flex items-center">
              {totalGasCosts.isLoading ? (
                <Skeleton className="h-3 w-[60px]" />
              ) : (
                <span className="text-sm text-red-500">{fees}</span>
              )}
            </div>
          </div>
        </div>
      </div>
      <DialogFooter className="pt-8 gap-2">
        <Button onClick={onCancel}>{t("confirmationModal.goBack")}</Button>
        <Button
          variant={"ghost"}
          onClick={onNext}
          size={"xs"}
          className="mx-auto"
        >
          <span>{t("confirmationModal.proceedAnyway")}</span>
        </Button>
      </DialogFooter>
    </div>
  );
};
