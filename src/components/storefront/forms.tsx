"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/public/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, sourcePage: "/" }),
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
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
      <Input
        type="email"
        required
        placeholder="you@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="sm:flex-1"
      />
      <Button type="submit" variant="brand">
        Subscribe
      </Button>
      {msg && (
        <p className={`text-sm sm:absolute sm:mt-14 ${status === "ok" ? "text-brand" : "text-red-600"}`}>{msg}</p>
      )}
    </form>
  );
}

export function ContactForm({
  mode,
  supportEmail,
}: {
  mode: "contact" | "support";
  supportEmail?: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [ticketId, setTicketId] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    const res = await fetch("/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, type: mode, age: Number(body.age) }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatus("ok");
      setTicketId(data.ticketId || "");
      setMsg(mode === "support" ? "Your support ticket is open. We reply within 24 hours." : "Your message is sent. Thank you!");
      e.currentTarget.reset();
    } else {
      setStatus("error");
      setMsg(data.error || "Something went wrong. Try again.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Full Name</Label>
          <Input name="name" required placeholder="Your name" />
        </div>
        <div>
          <Label>Email</Label>
          <Input name="email" type="email" required placeholder="you@email.com" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Age</Label>
          <Input name="age" type="number" min={10} max={100} required placeholder="18" />
        </div>
        {mode === "support" && (
          <div>
            <Label>Order ID (optional)</Label>
            <Input name="orderId" placeholder="ORD-20261228-XXXX" />
          </div>
        )}
      </div>
      {mode === "support" && (
        <div>
          <Label>Issue Type</Label>
          <select
            name="issueType"
            className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
          >
            <option value="missing-delivery">Missing delivery</option>
            <option value="payment-help">Payment help</option>
            <option value="invoice">Invoice issue</option>
            <option value="other">Other</option>
          </select>
        </div>
      )}
      <div>
        <Label>Message</Label>
        <Textarea name="message" required rows={5} placeholder="How can we help?" />
      </div>
      <Button type="submit" variant="brand" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : mode === "support" ? "Raise Ticket" : "Send Message"}
      </Button>
      {msg && (
        <p className={`text-sm ${status === "ok" ? "text-brand" : "text-red-600"}`}>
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

export function CheckoutForm({
  resourceSlug,
  priceINR,
  priceUSD,
}: {
  resourceSlug: string;
  priceINR: number;
  priceUSD: number;
}) {
  const router = useRouter();
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErr("");
    const form = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(form.entries()), resourceSlug, currency };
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
    router.push(`/order-success?orderId=${data.orderId}&status=demo&gateway=${data.gateway}`);
  }

  const price = currency === "INR" ? priceINR : priceUSD;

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
                currency === c ? "border-brand bg-brand text-white" : "border-line bg-white text-ink/70"
              }`}
            >
              {c === "INR" ? `₹ Pay in INR` : `$ Pay in USD`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Full Name</Label>
          <Input name="name" required placeholder="Your full name" />
        </div>
        <div>
          <Label>Email Address</Label>
          <Input name="email" type="email" required placeholder="you@email.com" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label>Gender</Label>
          <select
            name="gender"
            required
            className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <Label>Phone Number</Label>
          <Input name="phone" required placeholder="+91 98765 43210" />
        </div>
        <div>
          <Label>Pin Code</Label>
          <Input name="pinCode" required placeholder="400001" />
        </div>
      </div>

      <Button type="submit" variant="brand" size="lg" className="w-full" disabled={status === "sending"}>
        {status === "sending" ? "Creating order..." : `Pay ${currency === "INR" ? "₹" : "$"}${price} securely`}
      </Button>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <p className="text-center text-xs text-ink/45">
        Payment gateway keys are set from the Admin Panel. In demo mode, the order is created without a real charge.
      </p>
    </form>
  );
}

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const list = images.length ? images : [""];
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-[#eef2f1]">
        {list[active] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={list[active]} alt={title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-4xl font-bold text-ink/20">
            {title.charAt(0)}
          </div>
        )}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {list.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                i === active ? "border-brand" : "border-transparent opacity-70"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={`${title} ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
