import { useDeletedAt } from "@/hooks/use-metadata";

import { CeloBanner } from "./celo-banner";
import { CustomWarpRoutesBanner } from "./custom-warp-routes-banner";
import { EchosBanner } from "./echos-banner";
import { FaultProofsBanner } from "./fault-proofs-banner";
import { FaultProofsBanner2 } from "./fault-proofs-banner-2";
import { GravityBanner } from "./gravity-banner";
import { PepuBanner } from "./pepu-banner";
import { PowerloomBanner } from "./powerloom-banner";
import { ScheduledDeletion } from "./scheduled-deletion";
import { SuperstacksBanner } from "./superstacks-banner";
import { TelosBanner } from "./telos-banner";
import { UsdtApprovalBanner } from "./usdt-approval-banner";
import { WorldchainUsdcBanner } from "./worldchain-usdc";
import { XterioBanner } from "./xterio-banner";

export const Banners = () => {
  const deletedAt = useDeletedAt();

  return (
    <>
      {deletedAt && deletedAt > Date.now() && <ScheduledDeletion />}
      <SuperstacksBanner />
      <FaultProofsBanner />
      <FaultProofsBanner2 />
      <GravityBanner />
      <PepuBanner />
      <EchosBanner />
      <TelosBanner />
      <UsdtApprovalBanner />
      <CustomWarpRoutesBanner />
      <PowerloomBanner />
      <CeloBanner />
      <XterioBanner />
      <WorldchainUsdcBanner />
    </>
  );
};
