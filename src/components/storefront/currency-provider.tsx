"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Currency = "INR" | "USD";

const CurrencyContext = createContext<{
  currency: Currency;
  setCurrency: (c: Currency) => void;
}>({ currency: "INR", setCurrency: () => {} });

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("INR");

  useEffect(() => {
    const saved = window.localStorage.getItem("currency");
    if (saved === "USD" || saved === "INR") {
      setCurrencyState(saved);
      return;
    }
    // First visit: pick INR for Indian visitors (browser locale), USD otherwise.
    const lang = navigator.language || "en-IN";
    setCurrencyState(/^en-IN/i.test(lang) ? "INR" : "USD");
  }, []);

  function setCurrency(c: Currency) {
    setCurrencyState(c);
    window.localStorage.setItem("currency", c);
  }

  return <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
