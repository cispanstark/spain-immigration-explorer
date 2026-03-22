"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback } from "react";
import type { DashboardFilters, Locale } from "@/lib/types";

export function useFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const filters: DashboardFilters = {
    year: parseInt(searchParams.get("year") || "2024"),
    ccaa: searchParams.get("ccaa") || undefined,
    continent: searchParams.get("continent") || undefined,
  };

  const locale: Locale = (searchParams.get("lang") as Locale) || "es";

  const setFilter = useCallback(
    (key: string, value: string | undefined) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`?${params.toString()}`);
    },
    [searchParams, router]
  );

  const setLocale = useCallback(
    (newLocale: Locale) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("lang", newLocale);
      router.push(`?${params.toString()}`);
    },
    [searchParams, router]
  );

  return { filters, locale, setFilter, setLocale };
}
