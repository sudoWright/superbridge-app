import { useQuery } from "@tanstack/react-query";

import { useIsWidget } from "./use-is-widget";

export const useIsUpToDate = () => {
  const isWidget = useIsWidget();
  const NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA =
    process.env["NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA"];

  const query = useQuery({
    queryKey: ["up to date"],
    queryFn: () => fetch("/sha.txt").then((x) => x.text()),
    enabled: !!NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
    refetchInterval: 60_000,
  });

  if (
    isWidget ||
    !NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
    !query.data ||
    query.isFetching ||
    query.isLoading
  ) {
    return true;
  }

  const isUpToDate = NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA === query.data;

  if (!isUpToDate) {
    console.log("Version info", {
      NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
      queryData: query.data,
    });
  }

  return isUpToDate;
};
