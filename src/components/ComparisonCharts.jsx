import React from 'react';
import { BarChart3 } from 'lucide-react';

const METRICS = [
  { key: 'horsepowerHp', label: 'Horsepower', unit: 'hp', higherIsBetter: true },
  { key: 'torqueNm', label: 'Peak Torque', unit: 'Nm', higherIsBetter: true },
  { key: 'topSpeedKmh', label: 'Top Speed', unit: 'km/h', higherIsBetter: true },
  { key: 'zeroToHundredSec', label: '0–100 km/h Acceleration', unit: 's', higherIsBetter: false },
  { key: 'weightKg', label: 'Curb / Dry Weight', unit: 'kg', higherIsBetter: false },
];

const BAR_COLORS = ['bg-amber-500', 'bg-orange-500', 'bg-sky-500'];

export function ComparisonCharts({ vehicles = [] }) {
  if (vehicles.length < 2) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-5 w-5 text-amber-500" />
        <h3 className="text-lg font-bold">Telemetry & Performance Visual Comparison</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {METRICS.map((metric) => {
          const values = vehicles.map((v) => v?.metrics?.[metric.key] ?? null);
          const validValues = values.filter((val) => typeof val === 'number' && val > 0);
          if (validValues.length === 0) return null;

          const maxVal = Math.max(...validValues);
          const bestVal = metric.higherIsBetter
            ? Math.max(...validValues)
            : Math.min(...validValues);

          return (
            <div
              key={metric.key}
              className="rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50 dark:bg-obsidian-950 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{metric.label}</span>
                <span className="text-[11px] text-zinc-500">
                  {metric.higherIsBetter ? 'Higher is stronger' : 'Lower is faster/lighter'}
                </span>
              </div>

              <div className="space-y-2.5">
                {vehicles.map((v, idx) => {
                  const val = v?.metrics?.[metric.key];
                  const hasVal = typeof val === 'number' && val > 0;
                  const pct = hasVal ? Math.max(12, Math.round((val / maxVal) * 100)) : 0;
                  const isLeader = hasVal && val === bestVal;

                  return (
                    <div key={v.fullName || idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium text-zinc-700 dark:text-zinc-200 pr-2">
                          {v.fullName}
                        </span>
                        <span className="font-mono font-semibold shrink-0">
                          {hasVal ? `${val.toLocaleString()} ${metric.unit}` : 'N/A'}
                          {isLeader && (
                            <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-400">
                              Lead
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}