export default function AdminLoading() {
  return <div aria-label="Loading admin page" className="animate-pulse space-y-6">
    <div><div className="h-6 w-48 rounded bg-zinc-200/70" /><div className="mt-2 h-4 w-80 max-w-full rounded bg-zinc-200/70" /></div>
    <div className="flex flex-wrap gap-2"><div className="h-9 w-24 rounded-lg bg-zinc-200/70" /><div className="h-9 w-24 rounded-lg bg-zinc-200/70" /><div className="ml-auto h-9 w-36 rounded-lg bg-zinc-200/70" /></div>
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white"><div className="flex gap-4 border-b border-zinc-200 bg-zinc-50/80 px-4 py-3"><div className="h-4 w-24 rounded bg-zinc-200/70" /><div className="h-4 w-32 rounded bg-zinc-200/70" /><div className="h-4 w-20 rounded bg-zinc-200/70" /></div>{Array.from({ length: 6 }, (_, i) => <div key={i} className="flex gap-4 border-b border-zinc-100 px-4 py-4"><div className="h-4 w-28 rounded bg-zinc-200/70" /><div className="h-4 flex-1 rounded bg-zinc-200/70" /><div className="h-4 w-20 rounded bg-zinc-200/70" /></div>)}</div>
  </div>;
}
