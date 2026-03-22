"use client";

import useSWR from "swr";
import type { DashboardFilters } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function buildParams(filters: DashboardFilters): string {
  const params = new URLSearchParams();
  params.set("year", String(filters.year));
  if (filters.ccaa) params.set("ccaa", filters.ccaa);
  if (filters.continent) params.set("continent", filters.continent);
  return params.toString();
}

export function useDashboardData(filters: DashboardFilters) {
  const qs = buildParams(filters);

  const { data: population, isLoading: popLoading } = useSWR(
    `/api/population?${qs}`,
    fetcher
  );

  const { data: nationalities, isLoading: natLoading } = useSWR(
    `/api/population/nationalities?${qs}`,
    fetcher
  );

  const flowQs = new URLSearchParams();
  if (filters.continent) flowQs.set("continent", filters.continent);
  const { data: flows, isLoading: flowsLoading } = useSWR(
    `/api/flows?${flowQs.toString()}`,
    fetcher
  );

  const { data: filterOptions } = useSWR("/api/filters", fetcher);

  return {
    population,
    nationalities,
    flows,
    filterOptions,
    isLoading: popLoading || natLoading || flowsLoading,
  };
}
