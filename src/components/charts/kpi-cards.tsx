"use client";

import type { Locale } from "@/lib/types";
import { t } from "@/i18n";
import { formatNumber, formatPercent } from "@/lib/utils";

interface KpiCardsProps {
  locale: Locale;
  totalPopulation: number;
  yoyChange?: number;
  topNationality?: string;
  topNationalityCount?: number;
}

export function KpiCards({
  locale,
  totalPopulation,
  yoyChange,
  topNationality,
  topNationalityCount,
}: KpiCardsProps) {
  const cards = [
    {
      label: t(locale, "kpi.totalForeign"),
      value: formatNumber(totalPopulation),
      subvalue: null,
    },
    {
      label: t(locale, "kpi.yoyChange"),
      value: yoyChange != null ? formatPercent(yoyChange) : "—",
      subvalue: null,
      positive: yoyChange != null ? yoyChange > 0 : undefined,
    },
    {
      label: t(locale, "kpi.topNationality"),
      value: topNationality || "—",
      subvalue: topNationalityCount ? formatNumber(topNationalityCount) : null,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
        >
          <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
            {card.label}
          </p>
          <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
          {card.subvalue && (
            <p className="mt-1 text-sm text-zinc-500">{card.subvalue}</p>
          )}
        </div>
      ))}
    </div>
  );
}
