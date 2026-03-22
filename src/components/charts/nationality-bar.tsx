"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import { CONTINENT_COLORS } from "@/lib/constants";

interface NationalityBarProps {
  locale: Locale;
  data: { nationality: string; continent: string; total: number }[];
}

export function NationalityBar({ locale, data }: NationalityBarProps) {
  if (!data?.length) {
    return (
      <div className="flex h-full items-center justify-center text-zinc-500">
        {t(locale, "charts.noData")}
      </div>
    );
  }

  return (
    <div className="h-full">
      <h3 className="mb-3 text-sm font-medium text-zinc-400">
        {t(locale, "charts.nationalitiesTitle")}
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 80 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
          <XAxis
            type="number"
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          />
          <YAxis
            type="category"
            dataKey="nationality"
            stroke="#71717a"
            fontSize={11}
            tickLine={false}
            width={75}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => [formatNumber(Number(value)), t(locale, "charts.population")]}
            labelStyle={{ color: "#a1a1aa" }}
          />
          <Bar dataKey="total" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={CONTINENT_COLORS[entry.continent] || CONTINENT_COLORS.Otros}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
