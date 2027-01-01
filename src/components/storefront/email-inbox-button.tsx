"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

function inboxUrl(email: string) {
  const domain = email.toLowerCase().split("@")[1] || "";
  if (domain === "gmail.com" || domain === "googlemail.com") return "https://mail.google.com/mail/u/0/#inbox";
  if (["outlook.com", "hotmail.com", "live.com", "msn.com"].includes(domain)) {
    return "https://outlook.live.com/mail/0/inbox";
  }
  if (domain === "yahoo.com" || domain.endsWith(".yahoo.com")) return "https://mail.yahoo.com/d/folders/1";
  if (["icloud.com", "me.com", "mac.com"].includes(domain)) return "https://www.icloud.com/mail";
  if (domain === "proton.me" || domain === "protonmail.com") return "https://mail.proton.me/u/0/inbox";
  if (domain === "fastmail.com") return "https://app.fastmail.com/mail/Inbox";
  return email ? `mailto:${encodeURIComponent(email)}` : "mailto:";
}

export function EmailInboxButton() {
  const [href, setHref] = useState("mailto:");

  useEffect(() => {
    let email = "";
    try {
      email = sessionStorage.getItem("checkout_email") || "";
    } catch {
      // Fall back to the device's default mail app.
    }
    setHref(inboxUrl(email));
  }, []);

  function clearEmail() {
    try {
      sessionStorage.removeItem("checkout_email");
    } catch {
      // No cleanup needed when storage is unavailable.
    }
  }

  return (
    <a href={href} target="_blank" rel="noreferrer noopener" onClick={clearEmail}>
      <Button variant="brand">Open your inbox</Button>
    </a>
  );
}
