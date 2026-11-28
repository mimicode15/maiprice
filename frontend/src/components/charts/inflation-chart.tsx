"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHAIN_IDS, CHAINS, DEMO_TREND } from "@/lib/demo-data";
import { trendChange } from "@/lib/pricing";

export function InflationChart() {
  const cpi = trendChange("cpi");
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="h-[340px] rounded-3xl border border-ink/10 bg-white/70 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={DEMO_TREND} margin={{ top: 10, right: 16, bottom: 0, left: -10 }}>
            <CartesianGrid stroke="#2d2a26" strokeOpacity={0.08} vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#6f675c" }} axisLine={false} tickLine={false} />
            <YAxis
              domain={[99, 104.5]}
              tick={{ fontSize: 12, fill: "#6f675c" }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(45,42,38,0.1)",
                background: "#fbf6ea",
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {CHAIN_IDS.map((id) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                name={CHAINS[id].name}
                stroke={CHAINS[id].ink}
                strokeWidth={2.5}
                dot={false}
              />
            ))}
            <Line
              type="monotone"
              dataKey="cpi"
              name="Northern CPI"
              stroke="#2d2a26"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3">
        {CHAIN_IDS.map((id) => {
          const change = trendChange(id);
          const hot = change > cpi;
          return (
            <div
              key={id}
              className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-5 py-4"
            >
              <div>
                <p className="font-bold">{CHAINS[id].name}</p>
                <p className="text-xs text-ink-soft">6-week basket change</p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl">+{change.toFixed(1)}%</p>
                <p className={`text-xs font-semibold ${hot ? "text-sunset-ink" : "text-lime-ink"}`}>
                  {hot ? "Hotter than CPI" : "At or below CPI"}
                </p>
              </div>
            </div>
          );
        })}
        <p className="text-xs text-ink-soft">
          Demo index (week 1 = 100). The real version compares each category to its matching TPSO
          Northern-region index.
        </p>
      </div>
    </div>
  );
}
