"use client";

import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { SidebarFilters } from "@/components/layout/sidebar-filters";
import { KpiCards } from "@/components/charts/kpi-cards";
import { SpainChoropleth } from "@/components/maps/spain-choropleth";
import { TimeEvolution } from "@/components/charts/time-evolution";
import { NationalityBar } from "@/components/charts/nationality-bar";
import { ContinentDonut } from "@/components/charts/continent-donut";
import { useFilters } from "@/hooks/use-filters";
import { useDashboardData } from "@/hooks/use-dashboard-data";

function Dashboard() {
  const { filters, locale, setFilter, setLocale } = useFilters();
  const { population, nationalities, flows, filterOptions, isLoading } =
    useDashboardData(filters);

  const topNat = nationalities?.nationalities?.[0];

  return (
    <div className="flex h-screen flex-col">
      <Header
        locale={locale}
        onToggleLocale={() => setLocale(locale === "es" ? "en" : "es")}
      />
      <div className="flex flex-1 overflow-hidden">
        <SidebarFilters
          locale={locale}
          year={filters.year}
          ccaa={filters.ccaa}
          continent={filters.continent}
          filterOptions={filterOptions}
          onFilterChange={setFilter}
        />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            </div>
          ) : (
            <>
              {/* KPI Cards */}
              <KpiCards
                locale={locale}
                totalPopulation={population?.total || 0}
                topNationality={topNat?.nationality}
                topNationalityCount={topNat?.total}
              />

              {/* Map + Time Evolution */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <SpainChoropleth
                    locale={locale}
                    data={population?.data || []}
                    onCcaaClick={(code) => setFilter("ccaa", code)}
                  />
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <TimeEvolution
                    locale={locale}
                    data={flows?.data || []}
                  />
                </div>
              </div>

              {/* Nationalities + Continents */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <NationalityBar
                    locale={locale}
                    data={nationalities?.nationalities || []}
                  />
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <ContinentDonut
                    locale={locale}
                    data={nationalities?.continents || []}
                  />
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-zinc-950">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
