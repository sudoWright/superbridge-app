import { useTranslation } from "react-i18next";
import { P, match } from "ts-pattern";
import { formatUnits } from "viem";

import { RouteProvider } from "@/codegen/model";
import * as defaultAddresses from "@/constants/default-addresses";
import { useIsAcrossRoute } from "@/hooks/across/use-is-across-route";
import { useIsFlow, useIsIost } from "@/hooks/apps/use-is-flow";
import { useGasBalance } from "@/hooks/balances/use-gas-balance";
import { useHasInsufficientBalance } from "@/hooks/balances/use-has-insufficient-balance";
import { useBridgeDisabled } from "@/hooks/bridge/use-bridge-disabled";
import {
  useBridgeGasEstimateData,
  useBridgeGasEstimateStatus,
} from "@/hooks/bridge/use-bridge-gas-estimate";
import { useBridgeMax } from "@/hooks/bridge/use-bridge-max";
import { useBridgeMin } from "@/hooks/bridge/use-bridge-min";
import { useBridgePaused } from "@/hooks/bridge/use-bridge-paused";
import { useDeployment } from "@/hooks/deployments/use-deployment";
import { useFaultProofsWithdrawingBlocked } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked";
import { useFaultProofsUpgradeWithdrawingBlocked2 } from "@/hooks/fault-proofs/use-fault-proofs-withdrawing-blocked-2";
import { useNetworkFee } from "@/hooks/gas/use-network-fee";
import { useRouteHasRecipientAddressRestriction } from "@/hooks/recipient/use-has-recipient-address-restriction";
import { useRecipient, useSender } from "@/hooks/recipient/use-recipient";
import { useRouteRequest } from "@/hooks/routes/use-route-request";
import { useSelectedBridgeRoute } from "@/hooks/routes/use-selected-bridge-route";
import { useNativeToken } from "@/hooks/tokens/use-native-token";
import { useSelectedToken } from "@/hooks/tokens/use-token";
import { useBaseNativeTokenBalance } from "@/hooks/use-base-native-token-balance";
import { useFromChain, useToChain } from "@/hooks/use-chain";
import { useInitiatingChain } from "@/hooks/use-initiating-chain-id";
import {
  SMART_WALLET_CHAIN_IDS,
  useIs7702AccountOnChain,
  useIsContractAccountOnChain,
  useIsSmartWallet,
} from "@/hooks/use-is-contract-account";
import { useModal } from "@/hooks/use-modal";
import { useRequiredCustomGasTokenBalance } from "@/hooks/use-required-custom-gas-token-balance";
import { useWeiAmount } from "@/hooks/use-wei-amount";
import { useIsArbitrumDeposit, useIsWithdrawal } from "@/hooks/use-withdrawing";
import { useEvmWalletModal } from "@/hooks/wallets/use-evm-wallet-modal";
import { useSvmWalletModal } from "@/hooks/wallets/use-svm-wallet-modal";
import { useBridgeState } from "@/state/bridge";
import { formatDecimals } from "@/utils/format-decimals";
import { isGenericRouteError, isRouteQuote } from "@/utils/guards";
import { isAddressEqual } from "@/utils/is-address-equal";

import { Button } from "./ui/button";

export const BridgeButton = () => {
  const evmWalletModal = useEvmWalletModal();
  const svmWalletModal = useSvmWalletModal();
  const sender = useSender();
  const from = useFromChain();
  const to = useToChain();
  const weiAmount = useWeiAmount();
  const token = useSelectedToken();
  const { t } = useTranslation();
  const hasRecipientAddressRestriction =
    useRouteHasRecipientAddressRestriction();
  const faultProofsWithdrawingBlocked =
    useFaultProofsWithdrawingBlocked(useDeployment());
  const faultProofsWithdrawingBlocked2 =
    useFaultProofsUpgradeWithdrawingBlocked2(useDeployment());

  const isFlow = useIsFlow();
  const isIost = useIsIost();
  const openConfirmationModal = useBridgeState.useOpenConfirmationModal();
  const withdrawing = useIsWithdrawal();
  const isArbitrumDeposit = useIsArbitrumDeposit();
  const isAcross = useIsAcrossRoute();
  const recipient = useRecipient();
  const nativeToken = useNativeToken();
  const bridgeMax = useBridgeMax();
  const bridgeMin = useBridgeMin();
  const paused = useBridgePaused();
  const disabled = useBridgeDisabled();
  const route = useSelectedBridgeRoute();
  const routeRequest = useRouteRequest();
  const recipientAddressModal = useModal("RecipientAddress");
  const estimateSuccess = useBridgeGasEstimateStatus();
  const estimateData = useBridgeGasEstimateData();
  const isSmartWallet = useIsSmartWallet();
  const initiatingChain = useInitiatingChain();
  const is7702AccountOnInitiatingChain =
    useIs7702AccountOnChain(initiatingChain);
  const isContractAccountOnInitiatingChain =
    useIsContractAccountOnChain(initiatingChain);

  const fromEthBalance = useGasBalance(initiatingChain?.id);
  const baseNativeTokenBalance = useBaseNativeTokenBalance();

  const networkFee = useNetworkFee();

  const hasInsufficientBalance = useHasInsufficientBalance();
  const hasInsufficientGas = (() => {
    // todo: apply this to all apps
    if ((isFlow || isIost) && estimateData.data?.insufficientGas) {
      return true;
    }

    if (
      !networkFee.data ||
      !fromEthBalance.data ||
      !isRouteQuote(route.data?.result)
    ) {
      return false;
    }

    let availableGasBalance =
      fromEthBalance.data -
      BigInt(route.data.result.initiatingTransaction.value);

    return availableGasBalance < BigInt(networkFee.data.token.raw);
  })();

  const requiredCustomGasTokenBalance = useRequiredCustomGasTokenBalance();
  /**
   * Transferring native gas token to rollup, need to make sure wei + extraAmount is < balance
   * Transferring token to rollup, need to make sure extraAmount < balance
   */
  const hasInsufficientBaseNativeTokenBalance =
    !!requiredCustomGasTokenBalance &&
    typeof baseNativeTokenBalance.data !== "undefined" &&
    requiredCustomGasTokenBalance > baseNativeTokenBalance.data;

  const handleSubmitClick = () => {
    if (weiAmount === BigInt(0)) {
      return;
    }

    openConfirmationModal();
  };

  const submitButton: {
    onSubmit: () => void;
    buttonText: string;
    disabled: boolean;
    extra?: {
      text: string;
      onClick: () => void;
    };
  } = match({
    withdrawing,
    isAcross,
    paused,
    sender,
    hasInsufficientBalance,
    hasInsufficientGas,
    hasInsufficientBaseNativeTokenBalance,
    recipient,
    weiAmount,
    bridgeMax,
    bridgeMin,
    disabled,
    routeLoading: route.isLoading,
    validRoute: route.data && isRouteQuote(route.data.result),
    genericRouteQuoteError:
      route.data && isGenericRouteError(route.data.result)
        ? route.data.result.error
        : null,
    // we allow pulling quotes with no connected wallet, but
    // don't want to allow sending said quote
    zeroRouteAddress:
      !!routeRequest &&
      (isAddressEqual(
        from,
        routeRequest.sender,
        from,
        from?.solana ? defaultAddresses.svm : defaultAddresses.evm
      ) ||
        isAddressEqual(
          to,
          routeRequest?.recipient,
          to,
          to?.solana ? defaultAddresses.svm : defaultAddresses.evm
        )),
    estimateSuccess,
    isArbitrumDeposit,

    hasRecipientAddressRestriction,
    isSmartWallet,
    smartWalletSupportedOnDestination: SMART_WALLET_CHAIN_IDS.includes(
      to?.id ?? 0
    ),
    isRecipientAddressTheSameAsConnectedAccount: isAddressEqual(
      from,
      sender,
      to,
      recipient
    ),
    faultProofsWithdrawingBlocked,
    faultProofsWithdrawingBlocked2,

    is7702AccountOnInitiatingChain,
    isContractAccountOnInitiatingChain,
    isForcedWithdrawal:
      route.data &&
      isRouteQuote(route.data.result) &&
      route.data.id === RouteProvider.OptimismForcedWithdrawal,
  })
    .with(
      {
        isSmartWallet: true,
        smartWalletSupportedOnDestination: false,
        isRecipientAddressTheSameAsConnectedAccount: true,
      },
      () => ({
        onSubmit: () => {},
        buttonText: `Smart Wallets not supported on ${to?.name}`,
        disabled: true,
      })
    )
    .with({ withdrawing: true, faultProofsWithdrawingBlocked: true }, () => ({
      onSubmit: () => {},
      buttonText: "Withdrawals disabled",
      disabled: true,
    }))
    .with({ withdrawing: true, faultProofsWithdrawingBlocked2: true }, () => ({
      onSubmit: () => {},
      buttonText: "Withdrawals disabled",
      disabled: true,
    }))
    .with({ genericRouteQuoteError: P.string }, (d) => ({
      onSubmit: () => {},
      buttonText: d.genericRouteQuoteError,
      disabled: true,
    }))
    .with({ disabled: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.bridgingDisabled"),
      disabled: true,
    }))
    .with({ paused: true }, () => ({
      onSubmit: () => {},
      buttonText: t("buttons.bridgingPaused"),
      disabled: true,
    }))
    .when(
      ({ bridgeMax, weiAmount }) => bridgeMax !== null && weiAmount > bridgeMax,
      ({ bridgeMax }) => ({
        onSubmit: () => {},
        buttonText: (() => {
          const formatted = formatUnits(bridgeMax!, token?.decimals ?? 18);
          return t("bridgeLimit", {
            amount: formatDecimals(parseFloat(formatted)),
            symbol: token?.symbol,
          });
        })(),
        disabled: true,
      })
    )
    .with({ sender: undefined, recipient: undefined }, () => ({
      onSubmit: from?.solana ? svmWalletModal.open : evmWalletModal.open!,
      buttonText: t("connectWallet"),
      disabled: false,
    }))
    .with({ sender: undefined }, () => ({
      onSubmit: from?.solana ? svmWalletModal.open : evmWalletModal.open!,
      buttonText: t("connectChainWallet", { chain: from?.name }),
      disabled: false,
    }))
    .with({ recipient: undefined }, () => {
      // from EVM SC
      if (!from?.solana && !to?.solana) {
        return {
          onSubmit: () => recipientAddressModal.open(),
          buttonText: t("recipient.addRecipientAddress"),
          disabled: false,
        };
      }
      return {
        onSubmit: to?.solana ? svmWalletModal.open : evmWalletModal.open!,
        buttonText: t("connectChainWallet", { chain: to?.name }),
        disabled: false,
        extra: {
          onClick: () => recipientAddressModal.open(),
          text: t("orAddChainRecipient", { to: to?.name }),
        },
      };
    })
    .with(
      {
        hasRecipientAddressRestriction: true,
        isRecipientAddressTheSameAsConnectedAccount: false,
      },
      () => ({
        onSubmit: () => {},
        buttonText: t("recipient.checkRecipientAddress"),
        disabled: true,
      })
    )
    .with({ weiAmount: BigInt("0") }, () => ({
      onSubmit: () => {},
      buttonText: t("enterAnAmount"),
      disabled: true,
    }))
    .when(
      ({ bridgeMin, weiAmount }) => bridgeMin !== null && weiAmount < bridgeMin,
      ({}) => ({
        onSubmit: () => {},
        buttonText: (() => {
          const formatted = formatUnits(bridgeMin!, token!.decimals);
          return t("bridgeMin", {
            amount: formatDecimals(parseFloat(formatted)),
            symbol: token?.symbol,
          });
        })(),
        disabled: true,
      })
    )
    .with({ hasInsufficientBalance: true }, () => ({
      onSubmit: () => {},
      buttonText: t("insufficientFunds"),
      disabled: true,
    }))
    .with({ hasInsufficientGas: true }, (d) => ({
      onSubmit: handleSubmitClick,
      buttonText: t("insufficientGas", {
        symbol: nativeToken?.symbol,
      }),
      // Let's not disable here because people could actually submit with
      // a lower gas price via their wallet. A little power-usery but important imo
      // temp disable before we ship a better gas estimation flow
      disabled: true,
    }))
    .with({ hasInsufficientBaseNativeTokenBalance: true }, (d) => ({
      onSubmit: handleSubmitClick,
      buttonText: t("insufficientGas", {
        symbol: to?.nativeCurrency.symbol,
      }),
      disabled: true,
      extra: {
        text: `Why do I need ${to?.nativeCurrency.symbol} on ${from?.name}?`,
        onClick: () =>
          window.open(
            "https://help.superbridge.app/en/articles/10521423-insufficient-xxx-for-gas-orbit-rollups",
            "_blank"
          ),
      },
    }))
    .with({ estimateSuccess: { data: false } }, () => ({
      onSubmit: () => {},
      buttonText: "This bridge is likely to fail",
      disabled: true,
    }))
    .with(
      { isContractAccountOnInitiatingChain: true, isForcedWithdrawal: true },
      () => ({
        onSubmit: () => {},
        buttonText: "Escape hatch not available for smart accounts",
        disabled: true,
      })
    )
    .otherwise((d) => ({
      onSubmit: handleSubmitClick,
      buttonText: t("reviewBridge"),
      disabled:
        d.routeLoading ||
        d.zeroRouteAddress ||
        !d.validRoute ||
        d.estimateSuccess.isFetching,
    }));

  return (
    <div className="flex flex-col gap-1">
      <Button
        disabled={submitButton.disabled}
        onClick={submitButton.onSubmit}
        className="hover:scale-[1.02]"
      >
        {submitButton.buttonText}
      </Button>

      {!!submitButton.extra && (
        <Button
          onClick={submitButton.extra.onClick}
          size={"xs"}
          variant={"link"}
          className="text-muted-foreground hover:bg-transparent"
        >
          {submitButton.extra.text}
        </Button>
      )}
    </div>
  );
};
