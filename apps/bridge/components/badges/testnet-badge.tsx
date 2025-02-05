import clsx from "clsx";

import { useIsWidget } from "@/hooks/use-is-widget";

export const TestnetBadge = () => {
  const isWidget = useIsWidget();
  return (
    <span
      className={clsx(
        "text-xs shadow-xs font-heading inline-flex items-center pointer-events-none leading-none tracking-tighter rounded-full px-4 h-8 text-foreground",
        isWidget ? "bg-muted" : "bg-card"
      )}
    >
      Testnet
    </span>
  );
};
