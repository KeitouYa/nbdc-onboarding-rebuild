import type { TagVisualState } from "@/lib/onboarding/types";

type TagButtonProps = {
  label: string;
  state: TagVisualState;
  onClick: () => void;
};

const BASE_CLASSES =
  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1";

const STATE_CLASSES: Record<TagVisualState, string> = {
  // Hover shifts opacity, per spec.
  unselected:
    "cursor-pointer border-slate-300 bg-white text-slate-700 transition-opacity hover:opacity-60",
  // Selected tags are still clickable (click removes) but have no hover state.
  selected: "cursor-pointer border-indigo-600 bg-indigo-600 text-white",
  // `pointer-events-none` is deliberately avoided so the not-allowed cursor renders.
  disabled:
    "border-slate-200 bg-slate-50 text-slate-400 opacity-60 disabled:cursor-not-allowed",
};

export default function TagButton({ label, state, onClick }: TagButtonProps) {
  return (
    <button
      type="button"
      disabled={state === "disabled"}
      aria-pressed={state === "selected"}
      onClick={onClick}
      className={`${BASE_CLASSES} ${STATE_CLASSES[state]}`}
    >
      {label}
    </button>
  );
}
