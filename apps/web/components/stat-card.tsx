export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
    </article>
  );
}

