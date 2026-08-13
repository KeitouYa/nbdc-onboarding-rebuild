type InterestSummaryProps = {
  selectedCount: number;
  minInterests: number;
  maxInterests: number;
};

export default function InterestSummary({
  selectedCount,
  minInterests,
  maxInterests,
}: InterestSummaryProps) {
  const missing = minInterests - selectedCount;
  const meetsMinimum = missing <= 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-slate-700">Interests selected</p>
        <p aria-live="polite" className="text-sm font-semibold text-slate-900">
          <span className="text-2xl font-bold text-indigo-600">{selectedCount}</span>
          <span className="text-slate-500"> / {maxInterests}</span>
        </p>
      </div>

      {!meetsMinimum && (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          Select at least {minInterests} interests to continue — {missing} to go.
        </p>
      )}
    </div>
  );
}
