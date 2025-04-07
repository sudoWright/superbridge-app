import { AnimatePresence } from "framer-motion";
import type { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import { useState } from "react";

import { bridgeControllerGetBridgeConfigByDomainV4 } from "@/codegen";
import { PasswordRequiredDto } from "@/codegen/model";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Providers } from "@/components/Providers";
import { Analytics } from "@/components/analytics";
import { Bridge } from "@/components/bridge";
import { Head } from "@/components/head";
import { PasswordProtected } from "@/components/password";
import { InjectedState, InjectedStoreProvider } from "@/state/injected";
import { isPasswordRequiredDto } from "@/utils/guards";
import { createInjectedState } from "@/utils/injected-state/create-injected-state";

import { HyperlaneLiquidity } from "../components/hyperlane-liquidity";

const ignored = ["favicon", "locales", "_vercel", "_next", "fonts"];

export const getServerSideProps = async (
  context: GetServerSidePropsContext
) => {
  const { req } = context;

  if (
    !req.url ||
    req.method !== "GET" ||
    !req.headers.host ||
    ignored.find((x) => req.url?.includes(x))
  ) {
    throw new Error("Invalid request");
  }

  let requestHost = req.headers.host;

  if (
    req.headers.host?.includes("localhost") ||
    req.headers.host?.includes("ngrok")
  ) {
    // only need to change this when testing ?hyperlaneWarpRoutes
    requestHost = "hl.superbridge.app";
  }

  const queryParams = new URLSearchParams(req.url.split("?")[1]);

  const config = await bridgeControllerGetBridgeConfigByDomainV4({
    host: requestHost,
    hyperlaneWarpRoutes: queryParams.get("hyperlaneWarpRoutes") || undefined,
  }).catch(() => null);

  if (!config?.data) {
    throw new Error("Invalid request");
  }

  return {
    props: isPasswordRequiredDto(config.data)
      ? { ...config.data, host: requestHost, url: req.url }
      : createInjectedState({
          dto: config.data,
          host: requestHost,
          url: req.url,
        }),
  };
};

export default function IndexRoot(
  props: InjectedState | (PasswordRequiredDto & { host: string; url: string })
) {
  const [bridgeConfig, setBridgeConfig] = useState<InjectedState | null>(
    isPasswordRequiredDto(props) ? null : props
  );

  if (!bridgeConfig) {
    if (isPasswordRequiredDto(props)) {
      return (
        <PasswordProtected
          setConfig={(config) => {
            setBridgeConfig(
              createInjectedState({
                dto: config,
                host: props.host,
                url: props.url,
              })
            );
          }}
          host={props.host}
        />
      );
    }
    return null;
  }

  return (
    <InjectedStoreProvider initialValues={bridgeConfig}>
      <Providers>
        <Head />
        <Layout>
          <Index />
        </Layout>
        <Analytics />
      </Providers>
    </InjectedStoreProvider>
  );
}

function Index() {
  const router = useRouter();
  return (
    <PageTransition key={"index"}>
      <AnimatePresence mode="sync">
        <PageTransition key={"bridge"}>
          {router.asPath === "/hyperlane-liquidity" ? (
            <HyperlaneLiquidity />
          ) : (
            <Bridge key={"bridge"} />
          )}
        </PageTransition>
      </AnimatePresence>
    </PageTransition>
  );
}
