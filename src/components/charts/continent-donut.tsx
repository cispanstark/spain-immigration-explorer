"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n";
import { formatNumber, formatPercent } from "@/lib/utils";
import { CONTINENT_COLORS } from "@/lib/constants";

interface ContinentDonutProps {
  locale: Locale;
  data: { continent: string; total: number; percentage: number }[];
}

export function ContinentDonut({ locale, data }: ContinentDonutProps) {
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
        {t(locale, "charts.continentsTitle")}
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="continent"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
          >
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={CONTINENT_COLORS[entry.continent] || CONTINENT_COLORS.Otros}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value, name) => [
              formatNumber(Number(value)),
              String(name),
            ]}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px", color: "#a1a1aa" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
