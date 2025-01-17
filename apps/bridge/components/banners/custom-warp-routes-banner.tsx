import { useRouter } from "next/router";

import { useIsHyperlanePlayground } from "@/hooks/apps/use-is-hyperlane";

import { IconAlert } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export const CustomWarpRoutesBanner = () => {
  const isHyperlanePlayground = useIsHyperlanePlayground();
  const customRoutes = useRouter().query.hyperlaneWarpRoutes;

  if (isHyperlanePlayground && customRoutes) {
    return (
      <a
        href="https://help.superbridge.app/en/articles/10421037-custom-warp-routes"
        target="_blank"
      >
        <Alert>
          <IconAlert className="w-7 mt-1 h-auto animate-wiggle-waggle" />
          <AlertTitle>This bridge uses a custom warp route!</AlertTitle>
          <AlertDescription>
            <div className="text-foreground">
              Superbridge has not verified this warp route is valid. Make sure
              you trust the deployer! No guarantees are made about its safety.
            </div>
          </AlertDescription>
        </Alert>
      </a>
    );
  }

  return null;
};
