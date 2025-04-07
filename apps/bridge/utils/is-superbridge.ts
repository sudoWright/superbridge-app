import { SUPERBRIDGE_ID, SUPERBRIDGE_TESTNET_ID } from "@/constants/ids";

export const isSuperbridge = (id: string) =>
  [SUPERBRIDGE_ID, SUPERBRIDGE_TESTNET_ID].includes(id);

export const isSuperbridgeMainnet = (id: string) => SUPERBRIDGE_ID === id;
export const isSuperbridgeTestnet = (id: string) =>
  SUPERBRIDGE_TESTNET_ID === id;
