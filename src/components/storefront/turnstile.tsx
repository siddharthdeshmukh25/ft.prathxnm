"use client";

import { createContext, useContext, useEffect, useRef } from "react";

const TurnstileKeyContext = createContext<string>("");

/** Gives the admin-configured Turnstile site key to every form on the site. */
export function TurnstileProvider({ siteKey, children }: { siteKey: string; children: React.ReactNode }) {
  return <TurnstileKeyContext.Provider value={siteKey}>{children}</TurnstileKeyContext.Provider>;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: { sitekey: string; callback: (token: string) => void; "expired-callback"?: () => void; theme?: "light" | "dark" | "auto" }
      ) => string;
      reset: (id: string) => void;
    };
  }
}

/** Cloudflare Turnstile widget. Renders nothing when no site key is saved in the admin panel. */
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const configured = useContext(TurnstileKeyContext);
  const siteKey = configured || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onToken);
  callbackRef.current = onToken;

  useEffect(() => {
    if (!siteKey || !containerRef.current) return;
    let widgetId: string | undefined;
    let cancelled = false;

    const render = () => {
      if (cancelled || !window.turnstile || !containerRef.current || widgetId) return;
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => callbackRef.current(token),
        "expired-callback": () => callbackRef.current(""),
      });
    };

    if (window.turnstile) {
      render();
    } else {
      const existing = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
      if (existing) {
        existing.addEventListener("load", render);
      } else {
        const s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.async = true;
        s.defer = true;
        s.dataset.turnstile = "1";
        s.addEventListener("load", render);
        document.head.appendChild(s);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={containerRef} className="min-h-[65px]" />;
}
