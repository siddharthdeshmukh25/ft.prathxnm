"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem("cookie_consent")) setVisible(true);
  }, []);

  function choose(value: "accepted" | "essential") {
    window.localStorage.setItem("cookie_consent", value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-line bg-white p-4 shadow-xl sm:flex sm:items-center sm:gap-4">
      <p className="flex-1 text-sm text-ink/70">
        We use essential cookies to keep the site working. With your consent, we also use simple analytics cookies.{" "}
        <Link href="/policies/cookie-policy" className="font-medium text-brand underline">
          Cookie Policy
        </Link>
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button onClick={() => choose("essential")} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">
          Essential Only
        </button>
        <button onClick={() => choose("accepted")} className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white">
          Accept Analytics
        </button>
      </div>
    </div>
  );
}

export function AnalyticsTracker() {
  useEffect(() => {
    if (window.localStorage.getItem("cookie_consent") !== "accepted") return;
    const body = JSON.stringify({ path: window.location.pathname, referrer: document.referrer });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/public/analytics/track", new Blob([body], { type: "application/json" }));
    }
  }, []);
  return null;
}
