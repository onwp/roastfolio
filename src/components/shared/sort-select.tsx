"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function SortSelect({ defaultValue }: { defaultValue: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("sort", e.target.value);
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="inline-flex items-center gap-2">
      <label htmlFor="sort-select" className="sr-only">
        Sort roasts
      </label>
      <select
        id="sort-select"
        name="sort"
        defaultValue={defaultValue}
        onChange={handleChange}
        className="rounded-md border border-border bg-muted px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
      >
        <option value="date-desc">Newest first</option>
        <option value="date-asc">Oldest first</option>
        <option value="score-desc">Highest score</option>
        <option value="score-asc">Lowest score</option>
      </select>
    </div>
  );
}
