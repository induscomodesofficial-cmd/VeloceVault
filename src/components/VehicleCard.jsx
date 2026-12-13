import React from 'react';
import { Link } from 'react-router-dom';
import { Gauge, Zap, ArrowUpRight, GitCompare } from 'lucide-react';
import { CarImage } from './CarImage';

export function VehicleCard({ vehicle, onAddCompare }) {
  const overview = vehicle.overview || {};
  const specs = vehicle.technicalSpecs || {};

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-obsidian-900 hover:border-amber-500/60 transition-all duration-300 shadow-sm hover:shadow-amberGlow">
      <Link to={`/vehicle/${vehicle.slug}`} state={{ vehicle }} className="relative block">
        <CarImage src={vehicle.heroImageUrl} alt={overview.fullName} />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {overview.category && (
            <span className="rounded-full bg-black/75 backdrop-blur-md px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400 border border-amber-500/30">
              {overview.category}
            </span>
          )}
        </div>
        {overview.launchYear && (
          <span className="absolute top-3 right-3 rounded-full bg-black/75 backdrop-blur-md px-2.5 py-1 text-xs font-mono text-zinc-200 border border-white/10">
            {overview.launchYear}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          {overview.manufacturer} · {overview.country}
        </div>
        <Link
          to={`/vehicle/${vehicle.slug}`}
          state={{ vehicle }}
          className="mt-1 text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors"
        >
          {overview.fullName}
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400 flex-1">
          {overview.description}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-4 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
            <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span className="truncate">{specs.horsepower || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
            <Gauge className="h-3.5 w-3.5 text-orange-500 shrink-0" />
            <span className="truncate">{specs.topSpeed || 'N/A'}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Link
            to={`/vehicle/${vehicle.slug}`}
            state={{ vehicle }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 dark:text-white hover:text-amber-500"
          >
            Inspect Dossier <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {onAddCompare && (
            <button
              type="button"
              onClick={() => onAddCompare(overview.fullName)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
            >
              <GitCompare className="h-3.5 w-3.5" /> Compare
            </button>
          )}
        </div>
      </div>
    </div>
  );
}