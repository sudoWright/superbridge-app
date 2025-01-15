import { GoogleAnalytics } from "@next/third-parties/google";
import { posthog } from "posthog-js";
import { useEffect } from "react";

import { useApp } from "@/hooks/use-metadata";

export function Analytics() {
  const { metadata } = useApp();

  useEffect(() => {
    if (metadata.postHogKey && metadata.postHogHost) {
      posthog.init(metadata.postHogKey, {
        api_host: metadata.postHogHost,
        person_profiles: "always",
        loaded: (posthog) => {
          if (process.env["NODE_ENV"] === "development") posthog.debug();
        },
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
