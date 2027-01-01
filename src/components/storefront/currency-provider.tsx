"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Currency = "INR" | "USD";

const CurrencyContext = createContext<{ currency: Currency }>({ currency: "INR" });

/** India time zones -> INR. Used only when IP detection fails. */
const INDIA_TIME_ZONES = /^(Asia\/Kolkata|Asia\/Calcutta)$/i;

/**
 * Currency comes from the visitor's IP (detected on the server):
 * India -> INR, other countries -> USD. There is no manual switcher.
 */
export function CurrencyProvider({
  children,
  detected = null,
}: {
  children: React.ReactNode;
  detected?: Currency | null;
}) {
  const [currency, setCurrency] = useState<Currency>(detected ?? "INR");

  useEffect(() => {
    if (detected) {
      setCurrency(detected);
      return;
    }
    // IP detection unavailable: use the browser time zone first, then the language.
    // A browser in India often reports language "en-US", so the language alone is not enough.
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (INDIA_TIME_ZONES.test(timeZone)) {
        setCurrency("INR");
        return;
      }
    } catch {
      // ignore and fall through to the language check
    }
    const lang = navigator.language || "en-IN";
    setCurrency(/^(en|hi)-IN$/i.test(lang) ? "INR" : "USD");
  }, [detected]);

  return <CurrencyContext.Provider value={{ currency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
