import {
  ArbitrumDepositEthDto,
  ArbitrumDepositRetryableDto,
  ArbitrumForcedWithdrawalDto,
  ArbitrumWithdrawalDto,
  BridgeWithdrawalDto,
  CcipBridgeDto,
  CctpBridgeDto,
  EcoBridgeDto,
  ForcedWithdrawalDto,
  HyperlaneBridgeDto,
  LzBridgeV2Dto,
  OpInteropBridgeDto,
  PortalDepositDto,
  RelayBridgeDto,
  SignetDepositDto,
} from "@/codegen/model";

import { AcrossBridgeDto } from "./across";

export type AbritrumTransaction =
  | ArbitrumDepositEthDto
  | ArbitrumDepositRetryableDto
  | ArbitrumWithdrawalDto
  | ArbitrumForcedWithdrawalDto;
export type OptimismTransaction =
  | PortalDepositDto
  | BridgeWithdrawalDto
  | ForcedWithdrawalDto
  | OpInteropBridgeDto;

type All =
  | AbritrumTransaction
  | OptimismTransaction
  | CctpBridgeDto
  | AcrossBridgeDto
  | HyperlaneBridgeDto
  | LzBridgeV2Dto
  | CcipBridgeDto
  | EcoBridgeDto
  | RelayBridgeDto
  | SignetDepositDto;

export type Transaction = All & { mock?: true };
