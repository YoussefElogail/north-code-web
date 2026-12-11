"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/types/portfolio";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          theme?: "dark" | "light";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

interface RecaptchaWidgetProps {
  locale: Locale;
  resetKey: number;
  onTokenChange: (token: string) => void;
}

const SCRIPT_ID = "nc-google-recaptcha-script";

/**
 * Lightweight React 19 compatible Google reCAPTCHA v2 dark checkbox.
 * Automatically renders when NEXT_PUBLIC_RECAPTCHA_SITE_KEY is configured.
 */
export function RecaptchaWidget({
  locale,
  resetKey,
  onTokenChange,
}: RecaptchaWidgetProps) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const callbackRef = useRef(onTokenChange);

  useEffect(() => {
    callbackRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!siteKey) return;

    const renderWidget = () => {
      const grecaptcha = window.grecaptcha;
      const el = containerRef.current;
      if (!grecaptcha || !el) return;

      grecaptcha.ready(() => {
        if (!containerRef.current || widgetIdRef.current !== null) return;
        widgetIdRef.current = grecaptcha.render(containerRef.current, {
          sitekey: siteKey,
          theme: "dark",
          callback: (token: string) => callbackRef.current(token),
          "expired-callback": () => callbackRef.current(""),
          "error-callback": () => callbackRef.current(""),
        });
      });
    };

    if (window.grecaptcha) {
      renderWidget();
      return;
    }

    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = `https://www.google.com/recaptcha/api.js?render=explicit&hl=${locale}`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.addEventListener("load", renderWidget);
    return () => {
      script?.removeEventListener("load", renderWidget);
    };
  }, [siteKey, locale]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (window.grecaptcha && widgetIdRef.current !== null) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {
        // Ignore if widget unmounted
      }
    }
    callbackRef.current("");
  }, [resetKey]);

  if (!siteKey) {
    return null;
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div ref={containerRef} className="overflow-x-auto rounded-lg" />
    </div>
  );
}
