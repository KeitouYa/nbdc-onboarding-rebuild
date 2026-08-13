import type { Category } from "./types";

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Tag ids are namespaced by category so identical labels in different
 * categories stay independent selections.
 */
function makeCategory(id: string, label: string, tagLabels: string[]): Category {
  return {
    id,
    label,
    tags: tagLabels.map((tagLabel) => ({
      id: `${id}__${slugify(tagLabel)}`,
      label: tagLabel,
    })),
  };
}

export const CATEGORIES: Category[] = [
  makeCategory("food-drink", "Food & Drink", [
    "Beer",
    "Wine",
    "Cocktails",
    "Food Markets",
    "Street Food",
    "Coffee Culture",
  ]),
  makeCategory("music-nightlife", "Music & Nightlife", [
    "Nightlife",
    "Festivals",
    "Hip Hop",
    "Country",
    "Live Music",
    "LGBTQ+ Nightlife",
  ]),
  makeCategory("outdoors-nature", "Outdoors & Nature", [
    "Hiking",
    "Long Walks",
    "Boating",
    "Kayaking",
    "Beach Days",
    "Sunsets",
  ]),
  makeCategory("culture-learning", "Culture & Learning", [
    "History",
    "Museums",
    "Educational Tours",
    "Art Galleries",
    "Theatre",
  ]),
  makeCategory("city-life", "City Life", [
    "Rooftops",
    "Thrift & Vintage Shopping",
    "Street Art",
    "Off-the-Beaten-Path",
    "Tourist Attractions",
  ]),
  makeCategory("experiences", "Experiences", [
    "Epic Views",
    "Unique Experiences",
    "Spa & Wellness",
    "Sports & Games",
    "Seasonal Events",
  ]),
];
