import { DeploymentDto } from "@/codegen/model";
import { isOptimism } from "@/utils/deployments/is-mainnet";

import { useDeployments } from "../deployments/use-deployments";

const upgradeTimes: { [name: string]: Date | undefined } = {
  "world-chain": new Date("2025/01/23"),
  "world-chain-testnet": new Date("2025/01/16"),
  "shape-mainnet": new Date("2025/02/04"),
  "shape-testnet": new Date("2025/02/03"),
  "zora-sepolia": new Date("2025/02/27"),
  zora: new Date("2025/04/24"),
  "metal-mainnet": new Date("2025/06/13"),
  "donatuz-testnet": new Date("2025/07/10"),
  "test-uypjh07bt1-267286710ff30952": new Date("2025/07/10"),
  "perp-network-6bmvri0vqw-fe6c6611a84f3c62": new Date("2025/07/10"),
  "kulr-ai-supplychain-testnet-l1ts08s8vj-71fd091270f662ba": new Date(
    "2025/07/10"
  ),
  "up-sepolia-testnet-1equ1kvo69-66156b28baef170c": new Date("2025/07/10"),
  "echos-testnet-suoofpyv8g-70079deab30696f4": new Date("2025/07/10"),
  "vezo-network-16ltnu2c8j-fef419e109e701e6": new Date("2025/07/10"),
  "holypoly-ejrmfq3jhi-1400e04c5f251039": new Date("2025/07/10"),
  "cultura-testnet-7v5ruhfl8s-46ce3102af89d325": new Date("2025/07/10"),
  "plasmax-testnet-894jdgkj59-e90c9778e4471bac": new Date("2025/07/10"),
  "vezo-network-16ltnu2c8j-bfcb9392e484a6dc": new Date("2025/07/10"),
  "mia-op-test-2dzi1ygn6m-5720374a9e280b63": new Date("2025/07/10"),
  "continued-coral-reindeer-cmyobor4qs-efffa7aba44808a4": new Date(
    "2025/07/10"
  ),
  "ape-puddle-testnet-kk0k9f81dc-784a336f93c29e68": new Date("2025/07/10"),
  "smos-gkcic8rwb5-9ae66dfa56a8625f": new Date("2025/07/10"),
  "jam-ccw030wxbz-60d1a12d61cd5940": new Date("2025/07/10"),
  "hyphen-l2-qrdiv6er7v-74bd76ba4d049eea": new Date("2025/07/10"),
  "financialchain-ai-rsruq93rgd-94e66bf054a68d7b": new Date("2025/07/10"),
  "opkit-domains-jlpe79dzdp": new Date("2025/07/10"),
  "ultimate-silver-narwhal-6qksqiedjv-49738e9791861bf8": new Date("2025/07/10"),
  "zyra-network-ureawuhxeh-57c0c34413ae1c77": new Date("2025/07/10"),
  "nesa-evm-p872onmddr-b80b5cefd86a312a": new Date("2025/07/10"),
  "blockchaingratis-6qllo1kf1x-396a7e2f8c3d81d7": new Date("2025/07/10"),
  "perennial-testnet-op-base-tia-dphnnr04wr-a393b099584a1e6b": new Date(
    "2025/07/10"
  ),
  "kiva-network-oe8q3b433z-e281747aa689973f": new Date("2025/07/10"),
  "yelling-tomato-whale-2ib9sndb39-5d566699055a9eb1": new Date("2025/07/10"),
  "infirium-network-7rg8md0i5w-6154180677743f54": new Date("2025/07/10"),
  "dexfin-network-0m5v1l255d-5ef8d4fe38c2cec0": new Date("2025/07/10"),
  "interval-testnet-26gs1t52q6-8ce08b64307b4947": new Date("2025/07/10"),
  "lome-network-03j69aixoh-bf956b164831a859": new Date("2025/07/10"),
  "tea-assam-fo46m5b966-32f74f2af939fed4": new Date("2025/07/10"),
  "bitfi-p00c4t1rul-a7e07070cb86b23c": new Date("2025/07/10"),
  "sepolia-superseed-826s35710w": new Date("2025/07/10"),
  "testoprollup-nnlvv90cpy-276573b379fa9229": new Date("2025/07/10"),
  "prod-testnet-0eakp60405": new Date("2025/07/10"),
  "american-information-exchange-w1amy5wv8p-851348aae4a33ec3": new Date(
    "2025/07/10"
  ),
  "conduit-privy-demo-x4th9jbvm8-4c570b95bb7f6811": new Date("2025/07/10"),
  "creator-335av30doc-4783307b82e651f1": new Date("2025/07/10"),
  "doma-dev-ix58nm4rnd-649e18ea30cd146c": new Date("2025/07/10"),
  "testnet-0f871sgqn2-2a7d3d8ada904155": new Date("2025/07/10"),
  "ladys-memechain-o4d0xp2r0k-5093695ccf8a39d8": new Date("2025/07/10"),
  "worlds-hwbmpbzcnh": new Date("2025/07/10"),
  "nicks-rollup-o4zihxaplt-a79541f5b135af21": new Date("2025/07/10"),
  "plasmax-testnet-894jdgkj59-3a479eb08d685544": new Date("2025/07/10"),
  "crawshaw-network-anb7fzhujy-5c621770fb12f5a2": new Date("2025/07/10"),
  "codex-testnet-vmc5bxalmp-b58d8d8fe6b8b75a": new Date("2025/07/10"),
  "gradient-moy4pzhivd-c78971a3cdd04ded": new Date("2025/07/10"),
  "snaxchain-testnet": new Date("2025/07/10"),
  "mammothon-g2-testnet-4a2w8v0xqy-19a7ba80c20e5169": new Date("2025/07/10"),
  "onbrain-ai-wbcb4uqix3-2661f48fba49f168": new Date("2025/07/10"),
  "minabo-i8rj65ong3-d9ca2d22c84ba917": new Date("2025/07/10"),
  "up-sepolia-testnet-1equ1kvo69-b8bdc38a6e3449b6": new Date("2025/07/10"),
  "xrdna-testnet-s1zvdnqr3d-9a9087cc4f872e3f": new Date("2025/07/10"),
  "xprotocol-testnet-kzg4iy2205-78dfc42d43b4628b": new Date("2025/07/10"),
  "gad-testnet-odcwu549gj-39374912cd7b0494": new Date("2025/07/10"),
  "linguistic-lime-cat-uqdp9opn0a-9bd4e3b6c1bef718": new Date("2025/07/10"),
  "continuous-testnet-sfrfz89wxj-09903deafe4d2a7c": new Date("2025/07/10"),
  "greevnet-2q8km3qphp-364957372f51566e": new Date("2025/07/10"),
  "creator-335av30doc-b087a137d47b641a": new Date("2025/07/10"),
  "plutochain-evvh0wolp1-a5a87fc9a6e3ce19": new Date("2025/07/10"),
  "conduit-tenderly-test-a5osmcxiw3-28c2bdded8bde536": new Date("2025/07/10"),
  "hunters-g7bnil2smq-1a92f4400be2ee03": new Date("2025/07/10"),
  "synx-l7il0eq7d7-7b92fe6450462c53": new Date("2025/07/10"),
  "mint-sepolia-testnet": new Date("2025/07/10"),
  "apex-network-testnet-rdo9lsexfu-bbd229dbffe27806": new Date("2025/07/10"),
  "game-anu1rj0t7t-2d2b3916bd1295c8": new Date("2025/07/10"),
  "gliquid-network-m106jb7bj7-df61c74b6d5e8840": new Date("2025/07/10"),
  "gliquid-network-m106jb7bj7-c08cf811ab4b951a": new Date("2025/07/10"),
  "spacenet-p9rwc3junl-d6a6309edcf254e3": new Date("2025/07/10"),
  "numechapoc1-3iw799pu10-a8643062a42abbb8": new Date("2025/07/10"),
  "ancient-8-celestia-wib77nnwsq": new Date("2025/07/10"),
  "mass-8oamnaowr2": new Date("2025/07/10"),
  "play-ai-testnet-vfiyfzat85-b913d388f5e35baa": new Date("2025/07/10"),
  "complex-fuchsia-moose-h20g5rhz4u": new Date("2025/07/10"),
  "polynomial-network-testnet-x0tryg8u1c": new Date("2025/07/10"),
  "orderly-l2-4460-sepolia-8tc3sd7dvy": new Date("2025/07/10"),
  "rollinem-j0r5tnn4a9-8f5e89bd443e0fad": new Date("2025/07/10"),
  "skilled-lavender-donkey-qxjqx1l7iw": new Date("2025/07/10"),
  "aevo-testnet-k1zx5a2ajj-7ad31a7839baa0bf": new Date("2025/07/10"),
  "astro-network-5z1eiaofy8-689e27b7a2690db4": new Date("2025/07/10"),
  "night-testnet-brk51d2fuk-526563112dbfbe0c": new Date("2025/07/10"),
  "play-ai-testnet-v2-vnc8aeqmir-dbf6e786f2761576": new Date("2025/07/10"),
  "science-validation-network-ov1ez0sboj-f80dd12e65b4fe2b": new Date(
    "2025/07/10"
  ),
  "only-layer-dxypre7nhx-2ded73e84a7ab687": new Date("2025/07/10"),
  "sacred-jade-barnacle-mqh9vjk9wj": new Date("2025/07/10"),
  "web3-software-ox2bqawfwz-11f3da3c10cbca76": new Date("2025/07/10"),
  "vector-chain-av45jro7i2-3d73647f0ed1ce43": new Date("2025/07/10"),
  "doma-dev-ix58nm4rnd-b5f1ebfc491105e2": new Date("2025/07/10"),
  "wasin-chain-13shhfufhj-079023f9a7369b05": new Date("2025/07/10"),
  "sj-test-op-eth-celestia-fma7v7tjqv-551327ab9f8e60d5": new Date("2025/07/10"),
  "app-test-2-unbyopvsns-fc219ef60fd327bd": new Date("2025/07/10"),

  "superseed-mainnet-dd3dfa23e6440b20": new Date("2025/07/24"),
  // "perennial-lsv53i0ed8-21a750cba5d9822e": new Date("2025/07/24"),
  orderly: new Date("2025/07/24"),
  "mint-mainnet-0": new Date("2025/07/24"),
  "ancient-8-mainnet": new Date("2025/07/24"),
  "derive-mainnet": new Date("2025/07/24"),
  "lumio-mainnet": new Date("2025/07/24"),
  "polynomial-mainnet": new Date("2025/07/24"),
  // "phala-mainnet-0-e90ee1663c8a099f": new Date("2025/07/24"),
};

const ONE_DAY = 1000 * 60 * 60 * 24;
const ONE_WEEK = ONE_DAY * 7;
const TWO_WEEKS = ONE_WEEK * 2;

const getFaultProofsUpgradeTime = (deployment: DeploymentDto | null) => {
  const upgradeTime = upgradeTimes[deployment?.name ?? ""];

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return null;
  return upgradeTime;
};

export const useFaultProofsUpgradeTime = (deployment: DeploymentDto | null) => {
  return getFaultProofsUpgradeTime(deployment);
};

export const useFaultProofsWithdrawingBlocked = (
  deployment: DeploymentDto | null
) => {
  const upgradeTime = useFaultProofsUpgradeTime(deployment);

  if (!upgradeTime || !deployment || !isOptimism(deployment)) return false;
  // already happened
  if (deployment?.contractAddresses.disputeGameFactory) return false;

  const now = new Date();
  if (
    now > upgradeTime || // upgrade is delayed
    now.getTime() >
      upgradeTime.getTime() -
        (deployment.proveDuration + deployment.finalizeDuration)
  ) {
    return true;
  }

  return false;
};

export const useRecentlyFaultProofUpgradedDeployments = () => {
  const deployments = useDeployments();

  return deployments.filter((d) => {
    const upgradeTime = getFaultProofsUpgradeTime(d);
    if (!upgradeTime || !isOptimism(d)) return false;
    // hasn't upgraded yet
    if (!d?.contractAddresses.disputeGameFactory) return false;

    return new Date().getTime() < upgradeTime.getTime() + TWO_WEEKS;
  });
};
