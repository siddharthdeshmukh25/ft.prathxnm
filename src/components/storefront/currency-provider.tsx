"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Currency = "INR" | "USD";

const CurrencyContext = createContext<{ currency: Currency }>({ currency: "INR" });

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
    // IP detection unavailable: fall back to browser locale.
    const lang = navigator.language || "en-IN";
    setCurrency(/^(en|hi)-IN/i.test(lang) ? "INR" : "USD");
  }, [detected]);

  return <CurrencyContext.Provider value={{ currency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
