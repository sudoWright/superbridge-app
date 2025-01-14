import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";

import { useSettingsState } from "@/state/settings";

import { IconSimpleAlert, IconSlippage } from "../icons";
import { Input } from "../ui/input";

const useParsedSlippage = (
  x: string
): { isValid: false; data: null } | { isValid: true; data: number } => {
  if (!x) {
    return { isValid: true, data: 0 };
  }

  const v = parseFloat(x);
  if (Number.isNaN(v)) {
    return { isValid: false, data: null };
  }

  if (v > 5) {
    return { isValid: false, data: null };
  }

  return { isValid: true, data: v };
};

export const Slippage = () => {
  const slippage = useSettingsState.useSlippage();
  const setSlippage = useSettingsState.useSetSlippage();

  const [value, setValue] = useState(slippage.toString().replace(",", "."));
  const [debouncedValue] = useDebounce(value, 300);
  const parsed = useParsedSlippage(debouncedValue);

  useEffect(() => {
    if (parsed.isValid) {
      setSlippage(parsed.data);
    }
  }, [parsed]);

  return (
    <div className="border rounded-[16px] divide-y divide-border">
      <div className="flex items-start justify-between p-4">
        <div className="flex gap-2 items-start">
          <IconSlippage className="w-6 h-6 p-1 fill-muted-foreground" />
          <div className="flex flex-col items-start">
            <h3 className="font-heading text-sm">Max Slippage</h3>
            <p className="text-xs text-muted-foreground">
              Applies to select routes only.
            </p>
            <a
              href="https://help.superbridge.app/en/articles/10392183-slippage"
              target="_blank"
            >
              <p className="text-xs text-muted-foreground hover:text-foreground">
                Learn more…
              </p>
            </a>

            {!parsed.isValid && (
              <div className="flex items-center gap-1 mt-1 -ml-2 rounded-full bg-red-500/20 pl-2 pr-3 py-1">
                <IconSimpleAlert className="fill-red-500 h-3 w-auto" />
                <span className="text-xs text-red-500">Very high slippage</span>
              </div>
            )}
          </div>
        </div>
        <div className="relative">
          <Input
            type="text"
            inputMode="decimal"
            min="0.000"
            max="5.000"
            placeholder="0"
            value={value}
            onChange={(e) => {
              const inputValue = e.target.value.replace(",", ".");

              // Regular expression to match numbers with up to 3 decimal places
              const regex = /^\d*\.?\d{0,3}$/;

              if (regex.test(inputValue)) {
                setValue(inputValue);
              }
            }}
            className={
              !parsed.isValid
                ? "max-w-24 pr-8 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none border-2 border-red-500 bg-red-500/20"
                : "max-w-24 pr-8 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            }
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            %
          </span>
        </div>
      </div>
    </div>
  );
};
