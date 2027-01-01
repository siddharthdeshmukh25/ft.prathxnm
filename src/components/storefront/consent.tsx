"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem(CONSENT_KEY)) setVisible(true);
  }, []);

  function choose(value: "accepted" | "essential") {
    window.localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);
    window.dispatchEvent(new Event("cookie-consent-changed"));
  }

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-sm rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:left-auto sm:right-4"
      role="dialog"
      aria-label="Cookie consent"
    >
      <p className="text-sm leading-relaxed text-neutral-600">
        We use essential cookies to keep the site working. With your consent, we also use simple
        privacy-first analytics.{" "}
        <Link href="/policies/cookie-policy" className="font-medium text-neutral-900 underline">
          Cookie Policy
        </Link>
      </p>
      <div className="mt-3 flex flex-row gap-2">
        <button
          type="button"
          onClick={() => choose("essential")}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-full border border-neutral-200 px-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-neutral-900 px-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Accept Analytics
        </button>
      </div>
    </div>
  );
}

function sendTrack(path: string) {
  const params = new URLSearchParams(window.location.search);
  const body = JSON.stringify({
    path,
    referrer: document.referrer,
    utmSource: params.get("utm_source") || "",
    utmCampaign: params.get("utm_campaign") || "",
  });
  const blob = new Blob([body], { type: "application/json" });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/public/analytics/track", blob);
  } else {
    fetch("/api/public/analytics/track", { method: "POST", body: blob, keepalive: true }).catch(() => {});
  }
}

/** Fires one lightweight beacon per page view, only after analytics consent. */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string>("");

  useEffect(() => {
    const fire = () => {
      if (window.localStorage.getItem(CONSENT_KEY) !== "accepted") return;
      if (lastPath.current === pathname) return;
      lastPath.current = pathname;
      sendTrack(pathname);
    };
    fire();
    window.addEventListener("cookie-consent-changed", fire);
    return () => window.removeEventListener("cookie-consent-changed", fire);
  }, [pathname]);

  return null;
}
