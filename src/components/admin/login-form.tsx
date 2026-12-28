"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const LOCK_KEY = "admin_lockout_until";

function formatCountdown(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockUntil, setLockUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(LOCK_KEY) || 0);
      if (saved > Date.now()) setLockUntil(saved);
      else window.localStorage.removeItem(LOCK_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!lockUntil) return;
    const t = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockUntil) {
        setLockUntil(0);
        try {
          window.localStorage.removeItem(LOCK_KEY);
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => window.clearInterval(t);
  }, [lockUntil]);

  const lockedSec = lockUntil ? Math.max(0, Math.ceil((lockUntil - now) / 1000)) : 0;
  const locked = lockedSec > 0;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked) return;
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      router.push("/admin");
      router.refresh();
      return;
    }
    if (res.status === 423 && data.retryAfterSec) {
      const until = Date.now() + Number(data.retryAfterSec) * 1000;
      setLockUntil(until);
      setNow(Date.now());
      try {
        window.localStorage.setItem(LOCK_KEY, String(until));
      } catch {
        // ignore
      }
      setError(data.error || "Account locked. Try again later.");
    } else {
      setError(data.error || "Login failed.");
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">Admin Panel</p>
        <h1 className="mt-2 text-2xl font-extrabold">Sign in</h1>
        <p className="mt-1 text-sm text-ink/55">Authorized access only.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <Label>Email</Label>
            <Input name="email" type="email" required placeholder="admin@example.com" autoComplete="username" />
          </div>
          <div>
            <Label>Password</Label>
            <Input name="password" type="password" required placeholder="••••••••" autoComplete="current-password" />
          </div>
          {locked && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              Too many attempts. Login is locked. Try again in <strong className="font-mono">{formatCountdown(lockedSec)}</strong>.
            </p>
          )}
          {error && !locked && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" variant="brand" className="w-full" disabled={loading || locked}>
            {locked ? `Locked (${formatCountdown(lockedSec)})` : loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <p className="mt-5 text-xs text-ink/45">
          5 wrong tries lock login for 10 minutes. Next 5 lock for 20 minutes, then 2 hours.
        </p>
        <p className="mt-2 text-xs text-ink/45">
          Demo mode login: admin@example.com / admin123 (set in .env).
        </p>
      </div>
    </div>
  );
}
