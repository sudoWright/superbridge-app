import clsx from "clsx";

import {
  useIsPowerloomV1,
  useIsPowerloomV2,
} from "@/hooks/apps/use-is-powerloom";

import { IconArrowUpRight } from "../icons";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export const PowerloomBanner = () => {
  const isV1 = useIsPowerloomV1();
  const isV2 = useIsPowerloomV2();

  if (isV1) {
    return (
      <Alert>
        <AlertTitle>Powerloom Chain Has Migrated</AlertTitle>
        <AlertDescription>
          <div className="flex gap-1 mt-2.5">
            <Button asChild size={"xs"}>
              <a href="https://bridge-v2.powerloom.network" target="_blank">
                <span>V2 bridge</span>
                <IconArrowUpRight className="ml-1.5 h-2.5 w-auto fill-primary-foreground" />
              </a>
            </Button>
            <Button asChild size={"xs"}>
              <a href="https://migrate.powerloom.network" target="_blank">
                <span>Migration bridge</span>
                <IconArrowUpRight className="ml-1.5 h-2.5 w-auto fill-primary-foreground" />
              </a>
            </Button>
            <Button
              asChild
              size={"xs"}
              variant={"secondary"}
              className="ml-auto"
            >
              <a
                href="https://docs.powerloom.io/category/chain-migration/"
                target="_blank"
              >
                <span>Docs</span>
              </a>
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  if (isV2) {
    return (
      <Alert>
        <AlertTitle>Powerloom Chain Has Migrated</AlertTitle>
        <AlertDescription>
          <div className="flex gap-1 mt-2.5">
            <Button asChild size={"xs"}>
              <a href="https://migrate.powerloom.network" target="_blank">
                <span>Migration bridge</span>
              </a>
            </Button>
            <Button asChild size={"xs"} variant={"secondary"}>
              <a
                href="https://docs.powerloom.io/category/chain-migration/"
                target="_blank"
              >
                <span>Docs</span>
              </a>
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};
