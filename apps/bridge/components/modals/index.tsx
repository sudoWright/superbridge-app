import { LegalModal } from "../legal-modal";
import { CustomTokenListModal } from "../settings/custom-token-list-modal";
import { SettingsModal } from "../settings/settings-modal";
import { CustomTokenImportModal } from "../tokens/custom-token-import-modal";
import { TokensModal } from "../tokens/tokens-modal";
import { TosModal } from "../tos-modal";
import { WalletsDrawer } from "../wallets/wallets-drawer";
import { ActivityFilterModal } from "./activity-filter-modal";
import { AddNetworkModal } from "./add-network-modal";
import { BlockProveFinalisePausedModal } from "./block-prove-finalise-paused-modal";
import { ConfirmationModalV2 } from "./confirmation-modal-v2";
import { CustomWarpRoutesModal } from "./custom-warp-routes-modal";
import { BlockProvingModal } from "./fault-proofs/block-proving-modal";
import { BlockProvingModal2 } from "./fault-proofs/block-proving-modal-2";
import { FeeBreakdownModal } from "./fee-breakdown-modal";
import { FiatOnrampTokensModal } from "./fiat-onramp/fiat-onramp-token-modal";
import { GasInfoModal } from "./gas-info-modal";
import { RecipientAddressModal } from "./recipient-address-modal";
import { RouteSelectorModal } from "./route-selector-modal";
import { TransactionDetailsModal } from "./transaction-details-modal";
import { WithdrawalReadyToFinalizeModal } from "./withdrawal-ready-to-finalize-modal";

export const Modals = () => {
  return (
    <>
      <FeeBreakdownModal />
      <RecipientAddressModal />
      <RouteSelectorModal />
      <WithdrawalReadyToFinalizeModal />
      <CustomTokenImportModal />
      <TokensModal />
      <ConfirmationModalV2 />
      <TransactionDetailsModal />
      <GasInfoModal />
      <CustomWarpRoutesModal />
      <TosModal />
      <LegalModal />
      <CustomTokenImportModal />
      <CustomTokenListModal />
      <BlockProvingModal />
      <BlockProvingModal2 />
      <FiatOnrampTokensModal />
      <SettingsModal />
      <WalletsDrawer />
      <AddNetworkModal />
      <BlockProveFinalisePausedModal />
      <ActivityFilterModal />
    </>
  );
};
