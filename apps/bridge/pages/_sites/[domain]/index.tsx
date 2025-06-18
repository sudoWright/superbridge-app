import { AnimatePresence } from "framer-motion";
import type { GetStaticPropsContext } from "next";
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

export const getStaticProps = async (context: GetStaticPropsContext) => {
  let domain = context.params!.domain as string;

  if (process.env["NODE_ENV"] === "development") {
    // change this to load different apps
    domain = "usdc.superbridge.app";
  }

  const config = await bridgeControllerGetBridgeConfigByDomainV4({
    host: domain,
  });

  if (!config?.data) {
    throw new Error("Invalid request");
  }

  return {
    props: isPasswordRequiredDto(config.data)
      ? { ...config.data, host: domain, url: "url.href" }
      : createInjectedState({
          dto: config.data,
          host: domain,
          url: "url.href",
        }),
    revalidate: 60 * 60 * 2, // two hours in seconds
  };
};

export const getStaticPaths = () => ({
  paths: [], // Let fallback handle on-demand builds
  fallback: "blocking", // First request will SSR, then it's cached
});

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
  return (
    <PageTransition key={"index page transition"}>
      <AnimatePresence mode="sync">
        <PageTransition key={"bridge page transition"}>
          <Bridge key={"bridge"} />
        </PageTransition>
      </AnimatePresence>
    </PageTransition>
  );
}
