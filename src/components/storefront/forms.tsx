"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { useCurrency } from "./currency-provider";
import { Turnstile } from "./turnstile";

const selectClass =
  "h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15";

/* ------------------------------ Newsletter ------------------------------ */

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const res = await fetch("/api/public/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, honeypot, turnstileToken: token || undefined, sourcePage: window.location.pathname }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatus("ok");
      setMsg("You are subscribed. Watch your inbox for new drops.");
      setEmail("");
    } else {
      setStatus("error");
      setMsg(data.error || "Could not subscribe. Try again.");
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          type="email"
          required
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border-white/20 bg-white text-ink sm:flex-1"
          aria-label="Email address"
        />
        <input
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <Button type="submit" variant="brand" disabled={status === "sending"}>
          {status === "sending" ? "Subscribing..." : "Subscribe"}
        </Button>
      </div>
      <Turnstile onToken={setToken} />
      {msg && (
        <p className={`text-sm ${status === "ok" ? "text-emerald-300" : "text-red-300"}`} role="status">
          {msg}
        </p>
      )}
    </form>
  );
}

/* ------------------------- Contact / Support form ------------------------ */

export function ContactForm({
  mode,
  supportEmail,
  defaultOrderId = "",
}: {
  mode: "contact" | "support";
  supportEmail?: string;
  defaultOrderId?: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [token, setToken] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const body: Record<string, unknown> = Object.fromEntries(form.entries());
    body.age = Number(body.age);
    body.type = mode;
    if (token) body.turnstileToken = token;

    const res = await fetch("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatus("ok");
      setTicketId(data.ticketId || "");
      setMsg(
        mode === "support"
          ? "Your support ticket is open. A confirmation email is on its way. We reply within 24 hours."
          : "Your message is sent. A confirmation email is on its way."
      );
      formEl.reset();
    } else {
      setStatus("error");
      setMsg(data.error || "Something went wrong. Try again.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* CSS honeypot: bots fill it, humans never see it */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Do not fill this field
          <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${mode}-name`}>Full Name</Label>
          <Input id={`${mode}-name`} name="name" required placeholder="Your name" autoComplete="name" />
        </div>
        <div>
          <Label htmlFor={`${mode}-email`}>Email</Label>
          <Input id={`${mode}-email`} name="email" type="email" required placeholder="you@email.com" autoComplete="email" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${mode}-age`}>Age</Label>
          <Input id={`${mode}-age`} name="age" type="number" min={10} max={100} required placeholder="18" />
        </div>
        {mode === "support" && (
          <div>
            <Label htmlFor="support-orderId">Order ID (optional)</Label>
            <Input id="support-orderId" name="orderId" defaultValue={defaultOrderId} placeholder="ORD-20261228-XXXX" />
          </div>
        )}
      </div>

      {mode === "support" && (
        <div>
          <Label htmlFor="support-issueType">Issue Type</Label>
          <select id="support-issueType" name="issueType" className={selectClass} defaultValue="missing-delivery">
            <option value="missing-delivery">Missing delivery</option>
            <option value="payment-help">Payment help</option>
            <option value="invoice">Invoice issue</option>
            <option value="other">Other</option>
          </select>
        </div>
      )}

      <div>
        <Label htmlFor={`${mode}-message`}>Message</Label>
        <Textarea id={`${mode}-message`} name="message" required rows={5} placeholder="How can we help?" />
      </div>

      <Turnstile onToken={setToken} />

      <Button type="submit" variant="brand" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : mode === "support" ? "Raise Ticket" : "Send Message"}
      </Button>

      {msg && (
        <p className={`text-sm ${status === "ok" ? "text-brand" : "text-red-600"}`} role="status">
          {msg} {ticketId && <strong>({ticketId})</strong>}
        </p>
      )}

      {mode === "support" && supportEmail && (
        <p className="text-sm text-ink/55">
          Or email us directly:{" "}
          <a className="font-medium text-brand hover:underline" href={`mailto:${supportEmail}`}>
            {supportEmail}
          </a>
        </p>
      )}
    </form>
  );
}

/* -------------------------------- Checkout ------------------------------- */

export type CheckoutGatewayInfo = {
  razorpayEnabled: boolean;
  paypalEnabled: boolean;
  razorpayKeyId: string;
  allowRazorpayInternational: boolean;
  routingMode: "split" | "razorpay_all" | "dual";
  demo: boolean;
};

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (event: string, cb: () => void) => void };
  }
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay]");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.dataset.razorpay = "1";
    s.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
    s.addEventListener("error", () => resolve(false));
    document.head.appendChild(s);
  });
}

export function CheckoutForm({
  resourceSlug,
  priceINR,
  priceUSD,
  gatewayInfo,
  cancelled = false,
}: {
  resourceSlug: string;
  priceINR: number;
  priceUSD: number;
  gatewayInfo: CheckoutGatewayInfo;
  cancelled?: boolean;
}) {
  const router = useRouter();
  const { currency, setCurrency } = useCurrency();
  const [gatewayChoice, setGatewayChoice] = useState<"paypal" | "razorpay">("paypal");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [err, setErr] = useState("");

  const price = currency === "INR" ? priceINR : priceUSD;

  // What the buyer can use for the selected currency, based on admin routing mode.
  const rzpOk = gatewayInfo.razorpayEnabled && (currency === "INR" || gatewayInfo.allowRazorpayInternational);
  const pplOk = gatewayInfo.paypalEnabled && currency === "USD";
  const dualChoice = currency === "USD" && gatewayInfo.routingMode === "dual" && rzpOk && pplOk;
  const selectedGateway: "razorpay" | "paypal" | undefined =
    currency === "INR" ? (rzpOk ? "razorpay" : undefined) : dualChoice ? gatewayChoice : rzpOk && gatewayInfo.routingMode === "razorpay_all" ? "razorpay" : pplOk ? "paypal" : rzpOk ? "razorpay" : undefined;
  const demoMode = !selectedGateway;

  useEffect(() => {
    if (cancelled) setErr("Payment was cancelled. You can try again when ready.");
  }, [cancelled]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErr("");
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const body = { ...Object.fromEntries(form.entries()), resourceSlug, currency, gateway: selectedGateway };
    const res = await fetch("/api/checkout/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus("error");
      setErr(data.error || "Could not start checkout.");
      return;
    }

    if (data.demo) {
      router.push(`/order-success?orderId=${data.orderId}&status=demo&gateway=${data.gateway}`);
      return;
    }

    if (data.razorpay) {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setStatus("error");
        setErr("Could not load Razorpay checkout. Check your connection and try again.");
        return;
      }
      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        order_id: data.razorpay.orderId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: data.razorpay.brandName,
        description: `Order ${data.orderId}`,
        prefill: { name: data.razorpay.name, email: data.razorpay.email, contact: data.razorpay.phone },
        notes: { orderId: data.orderId },
        theme: { color: "#0f766e" },
        handler: async (resp: RazorpayResponse) => {
          const verify = await fetch("/api/checkout/verify-razorpay", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            }),
          });
          const vData = await verify.json().catch(() => ({}));
          if (!verify.ok) {
            setStatus("error");
            setErr(vData.error || "Payment verification failed. If money was deducted, raise a support ticket.");
            return;
          }
          router.push(`/order-success?orderId=${data.orderId}&gateway=razorpay&paymentId=${resp.razorpay_payment_id}`);
        },
      });
      rzp.on("payment.failed", () => {
        setStatus("error");
        setErr("Payment failed. No amount was deducted. Please try again.");
      });
      rzp.open();
      return;
    }

    if (data.paypal?.approveUrl) {
      window.location.href = data.paypal.approveUrl;
      return;
    }

    router.push(`/order-success?orderId=${data.orderId}&status=demo&gateway=${data.gateway}`);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm text-brand-dark">
        No account needed — your resource and invoice will be sent directly to this email right after payment.
      </div>

      <div>
        <Label>Currency</Label>
        <div className="flex gap-2">
          {(["INR", "USD"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                currency === c ? "border-brand bg-brand text-white" : "border-line bg-white text-ink/70 hover:border-brand/40"
              }`}
            >
              {c === "INR" ? `₹ Pay in INR` : `$ Pay in USD`}
            </button>
          ))}
        </div>
      </div>

      {dualChoice && (
        <div>
          <Label>Payment method</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ["paypal", "PayPal (USD)", "Pay with PayPal balance or linked card"],
                ["razorpay", "International Card", "Pay in USD via Razorpay"],
              ] as const
            ).map(([value, label, hint]) => (
              <label
                key={value}
                className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${
                  gatewayChoice === value ? "border-brand bg-brand/5" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="gatewayChoice"
                  value={value}
                  checked={gatewayChoice === value}
                  onChange={() => setGatewayChoice(value)}
                  className="mt-1"
                />
                <span>
                  <strong className="block">{label}</strong>
                  <span className="text-xs text-ink/55">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="co-name">Full Name</Label>
          <Input id="co-name" name="name" required placeholder="Your full name" autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="co-email">Email Address</Label>
          <Input id="co-email" name="email" type="email" required placeholder="you@email.com" autoComplete="email" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="co-gender">Gender</Label>
          <select id="co-gender" name="gender" required className={selectClass} defaultValue="male">
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <Label htmlFor="co-phone">Phone Number</Label>
          <Input id="co-phone" name="phone" required placeholder="+91 98765 43210" autoComplete="tel" />
        </div>
        <div>
          <Label htmlFor="co-pin">Pin Code</Label>
          <Input id="co-pin" name="pinCode" required placeholder="400001" autoComplete="postal-code" />
        </div>
      </div>

      <Button type="submit" variant="brand" size="lg" className="w-full" disabled={status === "sending"}>
        {status === "sending"
          ? "Starting secure payment..."
          : `Pay ${currency === "INR" ? "₹" : "$"}${price} securely`}
      </Button>

      {err && (
        <p className="text-sm text-red-600" role="alert">
          {err}
        </p>
      )}

      <p className="text-center text-xs text-ink/45">
        {demoMode
          ? "Payment gateways are not enabled yet. In demo mode your order is created without a real charge."
          : selectedGateway === "razorpay"
            ? "Secure payment by Razorpay. UPI, cards and net banking supported."
            : "You will be redirected to PayPal to complete your payment securely."}
      </p>
    </form>
  );
}

/* -------------------------------- Gallery -------------------------------- */

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const list = images.length ? images.slice(0, 5) : [""];
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    if (active >= list.length) setActive(0);
  }, [list.length, active]);

  const prev = () => setActive((i) => (i - 1 + list.length) % list.length);
  const next = () => setActive((i) => (i + 1) % list.length);

  return (
    <div>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-[#eef2f1]"
        onTouchStart={(e) => {
          touchStart.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStart.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
          touchStart.current = null;
        }}
      >
        {list[active] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={list[active]} alt={`${title} preview ${active + 1}`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-4xl font-bold text-ink/20">
            {title.charAt(0)}
          </div>
        )}
        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-line bg-white/90 p-2 text-ink shadow-sm backdrop-blur transition hover:bg-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-line bg-white/90 p-2 text-ink shadow-sm backdrop-blur transition hover:bg-white"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {list.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                i === active ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={`${title} thumbnail ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
