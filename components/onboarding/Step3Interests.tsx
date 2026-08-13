"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/onboarding/categories";
import {
  BIO_MAX_LENGTH,
  MAX_INTERESTS,
  MIN_INTERESTS,
} from "@/lib/onboarding/constants";
import type { CategoryFillState } from "@/lib/onboarding/types";
import AgreementCheckbox from "./AgreementCheckbox";
import BioField from "./BioField";
import CategoryCard from "./CategoryCard";
import InterestSummary from "./InterestSummary";
import ProgressBar from "./ProgressBar";
import SubmitButton from "./SubmitButton";

type Step3InterestsProps = {
  currentStep: number;
  totalSteps: number;
};

export default function Step3Interests({ currentStep, totalSteps }: Step3InterestsProps) {
  // The only real state on this page. Everything else is derived below.
  const [selectedTagIds, setSelectedTagIds] = useState<Set<string>>(new Set());
  const [bio, setBio] = useState("");
  const [hasAgreed, setHasAgreed] = useState(false);

  const selectedCount = selectedTagIds.size;
  const remainingSlots = MAX_INTERESTS - selectedCount;
  const isAtCap = selectedCount >= MAX_INTERESTS;
  const canSubmit =
    selectedCount >= MIN_INTERESTS && selectedCount <= MAX_INTERESTS && hasAgreed;

  function toggleTag(tagId: string) {
    setSelectedTagIds((prev) => {
      if (prev.has(tagId)) {
        const next = new Set(prev);
        next.delete(tagId);
        return next;
      }
      if (prev.size >= MAX_INTERESTS) return prev;
      return new Set(prev).add(tagId);
    });
  }

  function toggleCategory(categoryId: string) {
    const category = CATEGORIES.find((candidate) => candidate.id === categoryId);
    if (!category) return;

    setSelectedTagIds((prev) => {
      const unselected = category.tags.filter((tag) => !prev.has(tag.id));

      // Already full → deselect all of its tags.
      if (unselected.length === 0) {
        const next = new Set(prev);
        category.tags.forEach((tag) => next.delete(tag.id));
        return next;
      }

      // Enough slots left for the unselected tags → select them all.
      if (unselected.length <= MAX_INTERESTS - prev.size) {
        const next = new Set(prev);
        unselected.forEach((tag) => next.add(tag.id));
        return next;
      }

      // Not enough room → silent no-op.
      return prev;
    });
  }

  function handleSubmit() {
    window.alert("Registration successful!");
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />

      <header className="mt-8">
        <h1 className="text-2xl font-bold text-slate-900">What are you into?</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick {MIN_INTERESTS}–{MAX_INTERESTS} interests. Tap a category name to take the
          whole set.
        </p>
      </header>

      <div className="mt-6">
        <InterestSummary
          selectedCount={selectedCount}
          minInterests={MIN_INTERESTS}
          maxInterests={MAX_INTERESTS}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((category) => {
          const selectedInCategory = category.tags.filter((tag) =>
            selectedTagIds.has(tag.id),
          ).length;

          const fillState: CategoryFillState =
            selectedInCategory === 0
              ? "empty"
              : selectedInCategory === category.tags.length
                ? "full"
                : "partial";

          const unselectedCount = category.tags.length - selectedInCategory;
          const isTitleDisabled = fillState !== "full" && unselectedCount > remainingSlots;

          return (
            <CategoryCard
              key={category.id}
              category={category}
              selectedTagIds={selectedTagIds}
              selectedInCategory={selectedInCategory}
              fillState={fillState}
              isAtCap={isAtCap}
              isTitleDisabled={isTitleDisabled}
              onToggleTag={toggleTag}
              onToggleCategory={toggleCategory}
            />
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4">
        <BioField value={bio} maxLength={BIO_MAX_LENGTH} onChange={setBio} />
      </div>

      <div className="mt-6">
        <AgreementCheckbox checked={hasAgreed} onChange={setHasAgreed} />
      </div>

      <div className="mt-6">
        <SubmitButton disabled={!canSubmit} onClick={handleSubmit} />
      </div>
    </main>
  );
}
