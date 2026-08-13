export type InterestTag = {
  id: string;
  label: string;
};

export type Category = {
  id: string;
  label: string;
  tags: InterestTag[];
};

/** How much of a category is selected. Drives the card's highlight treatment. */
export type CategoryFillState = "empty" | "partial" | "full";

/** How a single tag should render. Derived from the selection set plus the global cap. */
export type TagVisualState = "unselected" | "selected" | "disabled";
