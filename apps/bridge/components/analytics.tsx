import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect } from "react";

import { useApp } from "@/hooks/use-metadata";

export function Analytics() {
  const { metadata } = useApp();

  useEffect(() => {
    if (metadata.postHogKey && metadata.postHogHost) {
      import("posthog-js").then(({ posthog }) =>
        posthog.init(metadata.postHogKey, {
          api_host: metadata.postHogHost,
          person_profiles: "always",
          loaded: (posthog) => {
            if (process.env["NODE_ENV"] === "development") posthog.debug();
          },
        })
      );
    }

    if (metadata.sentryDsn) {
      import("@sentry/react").then((module) => {
        module.init({
          dsn: metadata.sentryDsn,
          integrations: [],
        });
      });
    }
  }, []);

  return (
    <>
      {typeof window !== "undefined" && metadata.gId && (
        <GoogleAnalytics gaId={metadata.gId} />
      )}
    </>
  );
}
