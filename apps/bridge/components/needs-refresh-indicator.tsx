import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastTitle,
} from "@/components/ui/toast";
import { useIsUpToDate } from "@/hooks/use-is-up-to-date";

export const NeedsRefreshIndicator = () => {
  const isUpToDate = useIsUpToDate();

  if (isUpToDate) return null;

  return (
    <Toast
      duration={Infinity}
      className="flex items-start gap-0 py-5 px-6 border-none"
    >
      <div className="flex flex-col gap-1 w-full">
        <ToastTitle className="flex justify-start items-center gap-1 text-left w-full">
          <span>New version available</span>
        </ToastTitle>
        <ToastDescription className="text-left w-full !ml-0 text-[11px]">
          A new bridge version has been detected. Please refresh to get the
          latest updates.
        </ToastDescription>
      </div>

      <ToastAction
        onClick={() => window.location.reload()}
        altText="Refresh the page to get the latest updates"
        className="border-none text-xs"
      >
        Refresh
      </ToastAction>
    </Toast>
  );
};
