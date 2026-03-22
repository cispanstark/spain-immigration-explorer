"use client";

import type { Locale, FilterOptions } from "@/lib/types";
import { t } from "@/i18n";

interface SidebarFiltersProps {
  locale: Locale;
  year: number;
  ccaa?: string;
  continent?: string;
  filterOptions?: FilterOptions;
  onFilterChange: (key: string, value: string | undefined) => void;
}

export function SidebarFilters({
  locale,
  year,
  ccaa,
  continent,
  filterOptions,
  onFilterChange,
}: SidebarFiltersProps) {
  return (
    <aside className="w-64 shrink-0 border-r border-zinc-800 bg-zinc-950 p-4 space-y-6">
      {/* Year */}
      <div>
        <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
          {t(locale, "filters.year")}
        </label>
        <select
          value={year}
          onChange={(e) => onFilterChange("year", e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          {filterOptions?.years?.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          )) || <option value={year}>{year}</option>}
        </select>
      </div>

      {/* Region */}
      <div>
        <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
          {t(locale, "filters.region")}
        </label>
        <select
          value={ccaa || ""}
          onChange={(e) =>
            onFilterChange("ccaa", e.target.value || undefined)
          }
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">{t(locale, "filters.allRegions")}</option>
          {filterOptions?.regions?.map((r) => (
            <option key={r.code} value={r.code}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {/* Continent */}
      <div>
        <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
          {t(locale, "filters.continent")}
        </label>
        <select
          value={continent || ""}
          onChange={(e) =>
            onFilterChange("continent", e.target.value || undefined)
          }
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">{t(locale, "filters.allContinents")}</option>
          {filterOptions?.continents?.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}
