import { useEffect, useState } from "react";

import { BridgeConfigDto } from "@/codegen/model";
import {
  defaultBodyFont,
  defaultButtonFont,
  defaultHeadingFont,
} from "@/config/fonts";
import { isPasswordRequiredDto } from "@/utils/guards";

import { bridgeControllerGetBridgeConfigByDomainV4 } from "../codegen";
import { IconSpinner, SBLogo } from "./icons";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export const PasswordProtected = ({
  setConfig,
  host,
}: {
  host: string;
  setConfig: (b: BridgeConfigDto) => void;
}) => {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const previouslySetPassword = localStorage.getItem("password");
    if (previouslySetPassword) {
      setPassword(previouslySetPassword);
      setTimeout(() => {
        onSubmit(previouslySetPassword);
      }, 200);
    }
  }, []);

  const onSubmit = async (pw: string) => {
    setSubmitting(true);
    setError(false);
    try {
      const config = await bridgeControllerGetBridgeConfigByDomainV4({
        host,
        password: pw,
      });
      if (config.status >= 400) {
        throw new Error("Invalid password");
      }
      if (isPasswordRequiredDto(config.data)) {
        throw new Error("Invalid password");
      }

      localStorage.setItem("password", pw);

      setConfig(config.data);
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const fonts = `
@font-face {
  font-family: sb-heading;
  src: url(${defaultHeadingFont});
}
@font-face {
  font-family: sb-button;
  src: url(${defaultButtonFont});
}
@font-face {
  font-family: sb-body;
  src: url(${defaultBodyFont});
}`;

  return (
    <>
      <link rel="preload" href={defaultHeadingFont} as="font" crossOrigin="" />
      <link rel="preload" href={defaultButtonFont} as="font" crossOrigin="" />
      <link rel="preload" href={defaultBodyFont} as="font" crossOrigin="" />
      <style>{fonts}</style>

      <div className="fixed inset-0 p-4 flex flex-col gap-4 items-center justify-center bg-gradient-to-b from-[#A882FD] to-[#EAB5FF]">
        <div className="flex flex-col gap-6 px-6 pt-8 pb-6 rounded-3xl shadow-sm bg-card w-full max-w-[420px]">
          <h1 className="text-xl font-heading">Authentication Required</h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(password);
            }}
            className="flex flex-col w-full items-center gap-3"
          >
            <div className="grid w-full items-center gap-1.5">
              <label htmlFor="pw" className="font-heading">
                Enter password
              </label>
              <Input
                id="pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && (
                <p className="text-xs text-red-400">Invalid password</p>
              )}
            </div>

            <Button
              onClick={(e) => {
                e.preventDefault();
                onSubmit(password);
              }}
              disabled={submitting || !password}
              className="w-full h-12"
            >
              {submitting ? <IconSpinner className="h-6 w-auto" /> : "Log in"}
            </Button>
          </form>
        </div>
        <SBLogo className="h-7 w-auto" />
      </div>
    </>
  );
};
