"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n";
import { formatNumber } from "@/lib/utils";

interface TimeEvolutionProps {
  locale: Locale;
  data: { year: number; total_flows: number }[];
}

export function TimeEvolution({ locale, data }: TimeEvolutionProps) {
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
        {t(locale, "charts.timeTitle")}
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis
            dataKey="year"
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
          />
          <YAxis
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value) => [formatNumber(Number(value)), t(locale, "charts.flows")]}
            labelStyle={{ color: "#a1a1aa" }}
          />
          <Line
            type="monotone"
            dataKey="total_flows"
            stroke="#6366f1"
            strokeWidth={2.5}
            dot={{ fill: "#6366f1", r: 3 }}
            activeDot={{ r: 5, fill: "#818cf8" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
