"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronDown, Copy, LoaderCircle, Lock, Mail, Search, Send } from "lucide-react";

export type InquiryRow = {
  id: string; type: "contact" | "support"; ticketId: string; name: string; email: string; age: number;
  orderId: string; issueType: string; message: string; status: string; adminNote: string; createdAt: string;
};

const statusOptions = [
  { value: "new", label: "New" }, { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" }, { value: "resolved", label: "Resolved" },
];
const canonicalStatus = (status: string) => status === "ticket_open" ? "open" : status;
const statusLabel = (status: string) => statusOptions.find((option) => option.value === canonicalStatus(status))?.label ?? "Open";
function statusStyle(status: string) {
  if (status === "new") return "border-amber-200 bg-amber-50 text-amber-800";
  if (status === "open" || status === "ticket_open") return "border-blue-200 bg-blue-50 text-blue-800";
  if (status === "in_progress") return "border-purple-200 bg-purple-50 text-purple-800";
  if (status === "resolved") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  return "border-zinc-200 bg-zinc-50 text-zinc-700";
}
function statusDot(status: string) {
  if (status === "new") return "bg-amber-500";
  if (status === "open" || status === "ticket_open") return "bg-blue-500";
  if (status === "in_progress") return "bg-purple-500";
  return "bg-emerald-500";
}
function shortTime(value: string) {
  const date = new Date(value); const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "now"; if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`; if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?"; }

export function InboxClient({ inquiries, demo }: { inquiries: InquiryRow[]; demo: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<"contact" | "support">("support");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [noteDraft, setNoteDraft] = useState("");
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [statusToast, setStatusToast] = useState("");

  const tabItems = inquiries.filter((item) => item.type === tab);
  const filtered = useMemo(() => tabItems.filter((item) => {
    const status = canonicalStatus(statuses[item.id] ?? item.status);
    const matchesStatus = filter === "all" || (filter === "open" ? status === "open" || status === "ticket_open" : status === filter);
    const text = `${item.name} ${item.email} ${item.message}`.toLowerCase();
    return matchesStatus && text.includes(query.trim().toLowerCase());
  }), [tabItems, statuses, filter, query]);
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  useEffect(() => {
    setNoteDraft(selected?.adminNote ?? "");
    setStatusMenuOpen(false);
  }, [selected?.id]);

  useEffect(() => {
    const input = noteInputRef.current;
    if (!input) return;
    input.style.height = "36px";
    const nextHeight = Math.min(input.scrollHeight, 120);
    input.style.height = `${nextHeight}px`;
    input.style.overflowY = input.scrollHeight > 120 ? "auto" : "hidden";
  }, [noteDraft, selected?.id]);

  async function saveNote(item: InquiryRow) {
    setBusyId(item.id); setFeedback((f) => ({ ...f, [item.id]: "" }));
    const res = await fetch(`/api/admin/inquiries/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: statuses[item.id] ?? canonicalStatus(item.status), adminNote: noteDraft }) });
    const data = await res.json().catch(() => ({})); setBusyId("");
    if (!res.ok) { setFeedback((f) => ({ ...f, [item.id]: data.error || "Could not update this message." })); return; }
    setFeedback((f) => ({ ...f, [item.id]: "Saved" }));
    window.setTimeout(() => setFeedback((f) => f[item.id] === "Saved" ? { ...f, [item.id]: "" } : f), 2000);
    router.refresh();
  }

  async function updateStatus(item: InquiryRow, nextStatus: string) {
    const previousStatus = currentStatus;
    setStatusMenuOpen(false);
    setStatuses((current) => ({ ...current, [item.id]: nextStatus }));
    setStatusToast("");
    let res: Response;
    try {
      res = await fetch(`/api/admin/inquiries/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus, adminNote: noteDraft }) });
    } catch {
      setStatuses((current) => ({ ...current, [item.id]: previousStatus }));
      setStatusToast("Status update failed. Reverted to the previous status.");
      window.setTimeout(() => setStatusToast(""), 3500);
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatuses((current) => ({ ...current, [item.id]: previousStatus }));
      setStatusToast(data.error || "Status update failed. Reverted to the previous status.");
      window.setTimeout(() => setStatusToast(""), 3500);
      return;
    }
    setStatusToast("Status updated");
    window.setTimeout(() => setStatusToast(""), 1800);
    router.refresh();
  }

  async function copyEmail() {
    if (!selected) return;
    try { await navigator.clipboard.writeText(selected.email); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  }

  const currentStatus = selected ? statuses[selected.id] ?? canonicalStatus(selected.status) : "";
  const isNoteDirty = Boolean(selected && noteDraft !== (selected.adminNote ?? ""));
  const dateText = selected ? new Date(selected.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";

  return <div className="w-full">
    <header className="mb-5"><h1 className="text-2xl font-extrabold tracking-tight text-zinc-950">Contacts &amp; Support</h1><p className="mt-1 text-sm text-zinc-600">Manage incoming inquiries and customer support tickets.</p></header>
    {demo && <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">Inbox updates are unavailable until the store database is connected.</p>}

    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex rounded-xl border border-zinc-300 bg-white p-1" role="tablist" aria-label="Inbox type">{(["support", "contact"] as const).map((type) => { const count = inquiries.filter((item) => item.type === type).length; const active = tab === type; return <button key={type} type="button" role="tab" aria-selected={active} onClick={() => { setTab(type); setSelectedId(null); setMobileDetail(false); }} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "bg-zinc-950 text-white" : "text-zinc-700 hover:bg-zinc-100"}`}>{type === "support" ? "Support Tickets" : "General Contacts"}<span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${active ? "bg-white/15 text-white" : "bg-zinc-100 text-zinc-700"}`}>{count}</span></button>; })}</div>
    </div>

    <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-zinc-200 p-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" /><input type="search" name="inbox-search" autoComplete="off" data-lpignore="true" data-1p-ignore="true" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, or message" className="h-10 w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 outline-none placeholder:text-zinc-500 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10" /></label>
        <div className="flex gap-1 overflow-x-auto" aria-label="Filter by status">{[{ value: "all", label: "All" }, ...statusOptions].map((option) => { const active = filter === option.value; return <button key={option.value} type="button" onClick={() => setFilter(option.value)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${option.value === "all" ? (active ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50") : `${statusStyle(option.value)} ${active ? "ring-1 ring-current/20" : "opacity-75 hover:opacity-100"}`}`}>{option.value !== "all" && <span className={`h-1.5 w-1.5 rounded-full ${statusDot(option.value)}`} />}{option.label}</button>; })}</div>
      </div>

      <div className="grid min-h-[520px] h-[calc(100vh-340px)] max-h-[760px] grid-cols-1 lg:grid-cols-[minmax(280px,35%)_1fr]">
        <div className={`${mobileDetail ? "hidden" : "flex"} min-h-0 flex-col border-zinc-200 lg:flex lg:border-r`}>
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3"><p className="text-xs font-bold uppercase tracking-wide text-zinc-500">{tab === "support" ? "Tickets" : "Contacts"}</p><span className="text-xs text-zinc-500">{filtered.length} shown</span></div>
          <div className="min-h-0 flex-1 overflow-y-auto">{filtered.length === 0 ? <div className="px-5 py-12 text-center"><p className="text-sm font-semibold text-zinc-800">{tabItems.length === 0 ? (tab === "support" ? "No support tickets yet" : "No general contacts yet") : "No messages match your filter"}</p><p className="mt-1 text-xs text-zinc-500">{tabItems.length === 0 ? "New messages will appear here." : "Try another search or status filter."}</p></div> : filtered.map((item) => { const active = selected?.id === item.id; const st = statuses[item.id] ?? item.status; return <button key={item.id} type="button" onClick={() => { setSelectedId(item.id); setMobileDetail(true); }} className={`relative block w-full border-b border-zinc-100 px-4 py-3 text-left transition hover:bg-zinc-50 ${active ? "bg-zinc-100/70" : "bg-white"}`}><span className={`absolute inset-y-0 left-0 w-[3px] ${active ? "bg-zinc-950" : "bg-transparent"}`} /><span className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700">{initials(item.name)}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-zinc-950">{item.name || item.email}</span><span className="shrink-0 text-[11px] text-zinc-500">{shortTime(item.createdAt)}</span></span><span className="mt-0.5 block truncate text-xs text-zinc-500">{item.message}</span><span className={`mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-4 ${statusStyle(st)}`}>{statusLabel(st)}</span></span></span></button>; })}</div>
        </div>

        <div className={`${mobileDetail ? "flex" : "hidden"} min-h-0 flex-col lg:flex`}>{selected ? <>
          <header className="border-b border-zinc-200 px-6 py-4"><div className="flex items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-2"><button type="button" onClick={() => setMobileDetail(false)} className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 hover:text-zinc-950 lg:hidden"><ArrowLeft className="h-4 w-4" />Back</button><h2 className="truncate text-base font-semibold text-zinc-900">{selected.name || selected.email}</h2><div className="relative"><button type="button" aria-haspopup="menu" aria-expanded={statusMenuOpen} onClick={() => setStatusMenuOpen((open) => !open)} className={`inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors hover:brightness-95 ${statusStyle(currentStatus)}`}><span className={`h-1.5 w-1.5 rounded-full ${statusDot(currentStatus)}`} />{statusLabel(currentStatus)}<ChevronDown className="h-3 w-3 opacity-60" /></button>{statusMenuOpen && <div role="menu" className="absolute left-0 top-full z-20 mt-1 w-40 rounded-lg border border-zinc-200 bg-white p-1 shadow-md">{statusOptions.map((option) => <button key={option.value} type="button" role="menuitem" onClick={() => void updateStatus(selected, option.value)} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-zinc-800 hover:bg-zinc-50"><span className={`h-1.5 w-1.5 rounded-full ${statusDot(option.value)}`} />{option.label}{currentStatus === option.value && <Check className="ml-auto h-3.5 w-3.5 text-zinc-600" />}</button>)}</div>}</div></div><a href={`mailto:${selected.email}`} className="inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border border-zinc-300 px-3 text-xs font-semibold text-zinc-800 hover:border-zinc-500 hover:bg-zinc-50"><Mail className="h-3.5 w-3.5" />Reply via Email</a></div><div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-zinc-500"><span>{selected.email}</span><button type="button" title="Copy email" onClick={() => void copyEmail()} className="inline-flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" aria-label="Copy email">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}</button><span aria-hidden="true">?</span><span>Age {selected.age}</span><span aria-hidden="true">?</span><span>{dateText}</span></div></header>{statusToast && <div role="status" className={`border-b px-6 py-2 text-xs ${statusToast === "Status updated" ? "border-emerald-100 bg-emerald-50/60 text-emerald-800" : "border-red-100 bg-red-50 text-red-700"}`}>{statusToast}</div>}
          <div className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap break-words px-6 py-5 text-sm leading-relaxed text-zinc-800">{selected.message}</div>
          <section className="border-t border-zinc-200 bg-zinc-50/50 px-3 py-2.5 sm:px-4"><div className="mb-1.5 flex items-center justify-between gap-3"><h3 className="text-xs font-semibold text-zinc-900">Internal Note <span className="ml-1 font-normal text-zinc-500">Admins only</span></h3><label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">Status<select value={currentStatus} onChange={(e) => setStatuses((s) => ({ ...s, [selected.id]: e.target.value }))} className="h-7 rounded-md border border-zinc-300 bg-white px-2 text-xs font-medium text-zinc-900 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900">{statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label></div><div className="relative overflow-hidden rounded-lg border border-amber-200/90 bg-amber-50/35 transition focus-within:border-zinc-900 focus-within:bg-white focus-within:ring-1 focus-within:ring-zinc-900"><textarea ref={noteInputRef} rows={1} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && isNoteDirty && busyId !== selected.id) { e.preventDefault(); void saveNote(selected); } }} placeholder="Write an internal note for your team..." className="min-h-9 max-h-[120px] w-full resize-none border-0 bg-transparent py-2 pl-3 pr-12 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-0 focus:outline-none focus:ring-0" /><button type="button" disabled={!isNoteDirty || busyId === selected.id} onClick={() => void saveNote(selected)} title="Save note (Ctrl/Cmd + Enter)" aria-label="Save note" className={`absolute bottom-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${isNoteDirty ? "bg-zinc-900 text-white hover:bg-zinc-800" : "cursor-not-allowed bg-zinc-200/70 text-zinc-400"}`}>{busyId === selected.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : feedback[selected.id] === "Saved" ? <Check className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}</button></div>{feedback[selected.id] && feedback[selected.id] !== "Saved" && <p className="mt-1 text-[11px] text-red-700">{feedback[selected.id]}</p>}</section>
        </> : <div className="flex flex-1 flex-col items-center justify-center px-6 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500"><Mail className="h-5 w-5" /></span><p className="mt-3 text-sm font-semibold text-zinc-900">Select a message</p><p className="mt-1 text-xs text-zinc-500">Choose a contact or ticket to view its details.</p></div>}</div>
      </div>
    </section>
  </div>;
}
