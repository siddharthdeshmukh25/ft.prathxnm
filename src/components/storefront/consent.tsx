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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-line bg-white p-4 shadow-xl sm:flex sm:items-center sm:gap-4"
      role="dialog"
      aria-label="Cookie consent"
    >
      <p className="flex-1 text-sm leading-relaxed text-ink/70">
        We use essential cookies to keep the site working. With your consent, we also use simple privacy-first analytics.{" "}
        <Link href="/policies/cookie-policy" className="font-medium text-brand underline">
          Cookie Policy
        </Link>
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => choose("essential")}
          className="rounded-full border border-line px-4 py-2 text-xs font-semibold transition hover:bg-canvas"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink/90"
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
