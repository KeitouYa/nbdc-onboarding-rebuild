import type { Category, CategoryFillState, TagVisualState } from "@/lib/onboarding/types";
import TagButton from "./TagButton";

type CategoryCardProps = {
  category: Category;
  selectedTagIds: ReadonlySet<string>;
  selectedInCategory: number;
  fillState: CategoryFillState;
  /** Global cap reached — every unselected tag renders disabled. */
  isAtCap: boolean;
  /** Not full, and the remaining slots cannot fit this category's unselected tags. */
  isTitleDisabled: boolean;
  onToggleTag: (tagId: string) => void;
  onToggleCategory: (categoryId: string) => void;
};

const CARD_CLASSES: Record<CategoryFillState, string> = {
  empty: "border-slate-200 bg-white",
  // Partial and full use different accent colors so they read as distinct states.
  partial: "border-indigo-400 bg-indigo-50/60 ring-1 ring-indigo-200",
  full: "border-amber-400 bg-amber-50 ring-1 ring-amber-200",
};

const TITLE_CLASSES = {
  enabled:
    "cursor-pointer transition-opacity duration-200 hover:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 rounded",
  disabled: "text-slate-400 disabled:cursor-not-allowed",
};

export default function CategoryCard({
  category,
  selectedTagIds,
  selectedInCategory,
  fillState,
  isAtCap,
  isTitleDisabled,
  onToggleTag,
  onToggleCategory,
}: CategoryCardProps) {
  function tagState(tagId: string): TagVisualState {
    if (selectedTagIds.has(tagId)) return "selected";
    return isAtCap ? "disabled" : "unselected";
  }

  return (
    <section
      className={`rounded-2xl border p-4 transition-colors duration-300 ${CARD_CLASSES[fillState]}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">
          <button
            type="button"
            disabled={isTitleDisabled}
            onClick={() => onToggleCategory(category.id)}
            className={isTitleDisabled ? TITLE_CLASSES.disabled : TITLE_CLASSES.enabled}
          >
            {category.label}
          </button>
        </h3>

        {fillState === "full" && (
          <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
            ALL IN
          </span>
        )}
        {fillState === "partial" && (
          <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {selectedInCategory}/{category.tags.length}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {category.tags.map((tag) => (
          <TagButton
            key={tag.id}
            label={tag.label}
            state={tagState(tag.id)}
            onClick={() => onToggleTag(tag.id)}
          />
        ))}
      </div>
    </section>
  );
}
