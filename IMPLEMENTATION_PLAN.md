# Onboarding Step 3 — Implementation Plan

**Status:** approved, not yet implemented.
**Scope:** Step 3 of 3 only (interests + bio + agreement + submit). Frontend-only prototype, local state only, no backend, no navigation.
**Stack:** Next.js 15 App Router + TypeScript + Tailwind CSS. Animations via Tailwind transitions only — no animation library.

---

## 1. Resolved decisions

These were open questions in the draft plan; they are now settled and are the spec.

| # | Question | Decision |
|---|---|---|
| 1 | Cap condition for disabling unselected tags | `selectedCount >= 10` |
| 2 | Category title clicked when that category is already fully selected | **Deselect all** tags in that category |
| 3 | Category title clicked when the guard fails (not enough slots left) | **Silent no-op** — no message, no partial fill. The title is shown in a **disabled style** so the user can see why nothing happens (visual only; the rule is unchanged) |
| 4 | Guard arithmetic for select-all | Compare the category's **unselected** tag count against `remainingSlots` |

Carried forward as accepted assumptions (from the draft plan):

- Bio is **optional** — not part of the submit conditions. Empty and whitespace-only are both accepted.
- `bio` length is measured with `String.length` (UTF-16 code units), so one emoji costs 2 characters.
- **No** upper-bound message. Hitting 10 is communicated only by unselected tags becoming disabled.
- Disabled tags keep the real `disabled` attribute; cursor is styled so `not-allowed` actually renders (no `pointer-events-none`).
- Category title renders as a `<button>` inside the heading so it is keyboard-reachable (Enter/Space).
- `aria-live` on the running total so screen readers hear it change.
- Steps 1 and 2 do not exist and nothing persists. Step 3 renders standalone; submit sends nothing anywhere.
- Progress bar is 100% on arrival at Step 3, not after submit.
- Agreement link is `href="#"` — no modal, no destination page.
- Responsive category grid (1 col mobile → 2–3 cols desktop) with zero behavioral difference.
- `prefers-reduced-motion` guard: not included.
- No state reset after the success alert.

---

## 2. Prerequisite

The repository currently contains only `README.md`, so implementation starts by scaffolding:

```
create-next-app@15 --typescript --tailwind --app --eslint --no-src-dir --import-alias "@/*"
```

Next 15's scaffold ships **Tailwind v4** (CSS `@theme` block, no `tailwind.config.ts`). `README.md` must be moved aside for the scaffolder and restored afterwards.

---

## 3. File & component structure

```
app/
  layout.tsx
  page.tsx                      # renders <Step3Interests /> so `npm run dev` lands on it
  globals.css
lib/onboarding/
  constants.ts                  # MIN_INTERESTS, MAX_INTERESTS, BIO_MAX_LENGTH, TOTAL_STEPS
  types.ts                      # InterestTag, Category, CategoryFillState
  categories.ts                 # the 6 categories + 33 tags
components/onboarding/
  Step3Interests.tsx            # "use client" — the ONLY stateful component
  ProgressBar.tsx               # props: currentStep, totalSteps
  InterestSummary.tsx           # running total + "select at least 3" message
  CategoryCard.tsx              # clickable title + tag grid + count badge
  TagButton.tsx                 # presentational; receives a visual state string
  BioField.tsx                  # textarea + live character counter
  AgreementCheckbox.tsx         # checkbox + label containing a link
  SubmitButton.tsx              # disabled-aware button
```

### Why state lives only in `Step3Interests`

The 10-tag cap is **global**. A `CategoryCard` cannot decide whether one of its own tags is clickable without knowing the total selected across all six categories. So `Step3Interests` owns all state and every child is pure props-in / callback-out. `TagButton` in particular never sees the selection set — it receives a `visualState` string and renders.

Not extracting a `useInterestSelection` hook: for a prototype this size it is one more layer of indirection without a payoff. The two selection handlers live in `Step3Interests`.

### Constants

```
MIN_INTERESTS   = 3
MAX_INTERESTS   = 10
BIO_MAX_LENGTH  = 180
TOTAL_STEPS     = 3
```

---

## 4. Data

Tag ids are namespaced by category (`"food-drink__beer"`) so identical labels in different categories remain independent selections.

| Category | id | Tags | Count |
|---|---|---|---|
| Food & Drink | `food-drink` | Beer, Wine, Cocktails, Food Markets, Street Food, Coffee Culture | 6 |
| Music & Nightlife | `music-nightlife` | Nightlife, Festivals, Hip Hop, Country, Live Music, LGBTQ+ Nightlife | 6 |
| Outdoors & Nature | `outdoors-nature` | Hiking, Long Walks, Boating, Kayaking, Beach Days, Sunsets | 6 |
| Culture & Learning | `culture-learning` | History, Museums, Educational Tours, Art Galleries, Theatre | 5 |
| City Life | `city-life` | Rooftops, Thrift & Vintage Shopping, Street Art, Off-the-Beaten-Path, Tourist Attractions | 5 |
| Experiences | `experiences` | Epic Views, Unique Experiences, Spa & Wellness, Sports & Games, Seasonal Events | 5 |

**Total: 33 tags.**

Consequence of this data plus `MAX_INTERESTS = 10`, worth knowing but requiring no extra code: `ALL IN` is reachable for at most **two** categories at once, and only for the two 5-tag ones (5 + 5 = 10). A 6-tag category can never be combined with any other full category (6 + 5 = 11 > 10). From a clean slate, clicking a 6-tag title leaves 4 slots — not enough for any other category, so every other title click becomes a silent no-op until something is deselected.

---

## 5. State: real vs. derived

### Real state — three pieces, all in `Step3Interests`

| State | Type | Initial | Why it must be real |
|---|---|---|---|
| `selectedTagIds` | `Set<string>` | `new Set()` | Single source of truth for all interest selection |
| `bio` | `string` | `""` | Controlled textarea value |
| `hasAgreed` | `boolean` | `false` | Controlled checkbox value |

### Props, not state

`currentStep` (`3`) and `totalSteps` (`TOTAL_STEPS`) are passed to `ProgressBar`, which computes:

```
percent = (currentStep / totalSteps) * 100
```

applied as an inline `width` style with a Tailwind `transition-[width] duration-500`. Nothing is hard-coded to 100% — passing `currentStep={1}` renders 33%. They are props rather than state because Step 3 never mutates them; only a parent flow (which does not exist in this prototype) would.

### Derived on every render — no extra state, no `useEffect`

| Derived value | Expression |
|---|---|
| `selectedCount` | `selectedTagIds.size` |
| `remainingSlots` | `MAX_INTERESTS - selectedCount` |
| `isAtCap` | `selectedCount >= MAX_INTERESTS` |
| `selectedInCategory(cat)` | `cat.tags.filter(t => selectedTagIds.has(t.id)).length` |
| `fillState(cat)` | `0` → `empty`; `=== cat.tags.length` → `full`; else `partial` |
| `visualState(tag)` | in set → `selected`; else `isAtCap` → `disabled`; else `unselected` |
| `bioLength` | `bio.length` |
| `meetsMinimum` | `selectedCount >= MIN_INTERESTS` |
| `canSubmit` | `selectedCount >= MIN_INTERESTS && selectedCount <= MAX_INTERESTS && hasAgreed` |

**Why derived, not stored:** every value above is a pure function of `selectedTagIds`. Storing `selectedCount` or a per-category count map creates a second source of truth that can drift — the classic bug where a badge reads `3/6` while four chips look selected. `useMemo` is unnecessary at this scale (6 categories, 33 tags); it would only be worth adding for the per-category map if the list grew.

**Why `Set<string>`:** O(1) membership (checked once per tag per render), duplicates impossible, and category membership is always recoverable by walking `CATEGORIES`. Every update allocates a fresh `new Set(prev)` so React sees a new reference. `Record<string, boolean>` invites stale `false` entries; a nested `Record<categoryId, Set<tagId>>` would make the global count and the cap check more awkward.

---

## 6. Visual states

| Element | State | Treatment |
|---|---|---|
| Tag | `unselected` | Neutral surface + border; `hover:opacity-*` (or hover surface shift); `cursor-pointer`; `transition-*` |
| Tag | `selected` | Filled accent + accent border. **No hover state.** Still clickable (removes it) |
| Tag | `disabled` | Muted/faded, real `disabled` attribute, `disabled:cursor-not-allowed`, no hover change |
| Category card | `empty` | Default border, no badge emphasis |
| Category card | `partial` | Highlighted border + highlighted container; badge shows `selected / total` (e.g. `2/6`) |
| Category card | `full` | **Distinct** highlight color from `partial` (different accent hue) + border; badge shows `ALL IN` |
| Category title | enabled | Rendered as `<button>`; `cursor-pointer`, hover affordance. Applies when the category is `full` (click deselects all) or the guard can pass |
| Category title | disabled | When the category is not `full` **and** `unselected.length > remainingSlots`: muted text, real `disabled` attribute, `disabled:cursor-not-allowed`, no hover. Behavior is still the silent no-op of decision #3 — this only makes the reason visible |
| Textarea | focused | Highlighted border via `focus:border-*` / `focus:ring-*` |
| Submit | disabled | Muted, `disabled` attribute, `disabled:cursor-not-allowed` |

All transitions are Tailwind utilities (`transition-colors`, `transition-opacity`, `transition-[width]`) — no library.

---

## 7. Interaction flows

### 7.1 Click an unselected tag, below the cap

`toggleTag(id)` → `next = new Set(prev); next.add(id); setSelectedTagIds(next)`.

Re-render effects:
- that tag flips to `selected`
- `selectedCount` / `remainingSlots` update; the running total re-renders (`aria-live` announces it)
- its category recomputes to `partial` or `full` (badge and border follow)
- if the new count reaches **10**, every still-unselected tag across all six categories re-renders as `disabled` in the same pass
- if the count reaches **3**, the "select at least 3" message disappears and Submit enables provided `hasAgreed`

### 7.2 Click a selected tag

Same `toggleTag(id)` → `next.delete(id)`.

- category may drop `full → partial` or `partial → empty` (`ALL IN` reverts to `n/total`, full-highlight reverts to partial-highlight or plain)
- if the count was 10, all previously disabled tags return to `unselected` and become hoverable/clickable again
- if the count drops to 2, the minimum message returns and Submit disables

### 7.3 Click a disabled tag

Nothing happens. The button carries the real `disabled` attribute so the handler cannot fire; `toggleTag` also guards on `isAtCap` defensively.

### 7.4 Click a category title

`toggleCategory(categoryId)`:

```
unselected = cat.tags.filter(t => !selectedTagIds.has(t.id))

if (unselected.length === 0)                   // category is full
    remove every tag in cat from the set       // decision #2: deselect all
else if (unselected.length <= remainingSlots)  // decision #4: unselected vs. remaining
    add every tag in unselected to the set
else
    no-op                                      // decision #3: silent
```

All three branches are a single `setSelectedTagIds` call (or no call at all), so there is exactly one re-render.

Effects of the select-all branch: category becomes `full`, badge switches to `ALL IN`, border/container switch to the full-selection color, and if the total now equals 10 every other unselected tag disables.

Effects of the deselect-all branch: category returns to `empty`, badge reverts, and slots free up — which can un-disable tags elsewhere and can drop the total below 3, restoring the minimum message and disabling Submit.

### 7.5 Type in the bio

`setBio(e.target.value)`. Two layers enforce the limit:
- `maxLength={180}` on the textarea blocks typing past the cap at the DOM level
- the handler slices to `BIO_MAX_LENGTH` as a paste-safety net

Counter renders `{bio.length}/180` and updates on every keystroke, starting at `0/180`. The textarea has a fixed height with `overflow-y-auto`, so overflow scrolls internally (no auto-resize). Focus highlights the border.

Bio does **not** affect `canSubmit`.

### 7.6 Toggle the agreement checkbox

`setHasAgreed(v => !v)`. Unchecked by default; click checks it, click again unchecks. Submit re-evaluates. The `<a>` inside the label calls `stopPropagation()` so clicking the agreement link does not also toggle the checkbox.

### 7.7 Click Submit

Enabled only when `canSubmit`. Handler calls:

```
window.alert("Registration successful!")
```

No navigation, no state reset, no payload sent anywhere.

---

## 8. Notes carried from the review

- The `selectedCount <= MAX_INTERESTS` clause in `canSubmit` is defensive; with the guard in 7.4 the count can never exceed 10.
- `disabled` buttons swallow pointer events in some browsers, which is why the not-allowed cursor is applied via `disabled:cursor-not-allowed` on the button itself and `pointer-events-none` is deliberately avoided.
- A clickable `<h3>` would not be keyboard-reachable, hence the `<button>` inside the heading.

---

## 9. Out of scope

Not built, and not to be added without a request: Steps 1 and 2, routing between steps, persistence across reload, form validation messages beyond the `< 3` minimum message, a maximum-reached message, an agreement modal, submit payload logging, and any behavior not described above.
