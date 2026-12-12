export default function AdminLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#f7f4f7] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="h-3 w-32 rounded bg-[#e9dfe9]" />
        <div className="mt-4 h-9 w-64 max-w-full rounded-lg bg-[#e9dfe9]" />
        <div className="mt-3 h-4 w-96 max-w-full rounded bg-[#eee7ee]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="h-24 rounded-2xl bg-white" />
          <div className="h-24 rounded-2xl bg-white" />
          <div className="h-24 rounded-2xl bg-white" />
        </div>
        <div className="mt-6 h-14 rounded-2xl bg-white" />
        <div className="mt-5 h-64 rounded-2xl bg-white" />
      </div>
    </main>
  );
}
