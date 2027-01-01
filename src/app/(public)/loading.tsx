export default function PublicLoading() {
  return <div aria-label="Loading page" className="mx-auto w-full max-w-6xl animate-pulse px-4 py-10 sm:px-6">
    <div className="h-5 w-28 rounded-lg bg-zinc-200/70" />
    <div className="mt-5 h-12 max-w-xl rounded-lg bg-zinc-200/70" />
    <div className="mt-3 h-4 max-w-md rounded-lg bg-zinc-200/70" />
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><div className="h-64 rounded-xl border border-zinc-200 bg-white p-4"><div className="h-36 rounded-lg bg-zinc-200/70" /><div className="mt-4 h-5 w-3/4 rounded bg-zinc-200/70" /><div className="mt-3 h-4 w-1/2 rounded bg-zinc-200/70" /></div><div className="hidden h-64 rounded-xl border border-zinc-200 bg-white p-4 sm:block"><div className="h-36 rounded-lg bg-zinc-200/70" /><div className="mt-4 h-5 w-3/4 rounded bg-zinc-200/70" /><div className="mt-3 h-4 w-1/2 rounded bg-zinc-200/70" /></div><div className="hidden h-64 rounded-xl border border-zinc-200 bg-white p-4 lg:block"><div className="h-36 rounded-lg bg-zinc-200/70" /><div className="mt-4 h-5 w-3/4 rounded bg-zinc-200/70" /><div className="mt-3 h-4 w-1/2 rounded bg-zinc-200/70" /></div></div>
  </div>;
}
