import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Compass, Clock, Building2, Sparkles, AlertCircle } from 'lucide-react';
import {
  FEATURED_VEHICLES,
  MANUFACTURERS,
  POPULAR_SEARCHES,
  TRENDING_QUERIES,
  VEHICLE_CATEGORIES,
} from '../data/catalog';
import { SearchBar } from '../components/SearchBar';
import { VehicleCard } from '../components/VehicleCard';
import { useVehicleSearch } from '../hooks/useVehicleSearch';
import { useGarage } from '../hooks/useGarage';

export function HomePage() {
  const navigate = useNavigate();
  const { executeSearch, loading, error } = useVehicleSearch();
  const { recentlyViewed } = useGarage();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const handleSearch = async (query) => {
    try {
      const vehicle = await executeSearch(query);
      navigate(`/vehicle/${vehicle.slug}`, { state: { vehicle } });
    } catch {
      // error displayed inline below SearchBar
    }
  };

  const handleCompareShortcut = (vehicleName) => {
    navigate(`/compare?add=${encodeURIComponent(vehicleName)}`);
  };

  const visibleFeatured =
    selectedCategory === 'All'
      ? FEATURED_VEHICLES
      : FEATURED_VEHICLES.filter((v) => v.overview.category === selectedCategory);

  return (
    <div className="space-y-16 pb-12">
      {/* HERO SECTION */}
      <section className="vault-grid-bg border-b border-zinc-200 dark:border-zinc-800/80 py-16 sm:py-24 px-4">
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-500">
            <Sparkles className="h-3.5 w-3.5" />
            VELOCEVAULT 2.0 · AI Automotive Encyclopedia & Telemetry Studio
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Every Machine <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Has a Story.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
            Search any production car, homologation special, or hypercar to inspect technical engineering specs, generational history, provenance, valuation estimates, and multi-angle public photography.
          </p>

          <SearchBar onSearch={handleSearch} loading={loading} />

          {error && (
            <div className="mx-auto max-w-2xl rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400 flex items-center gap-2 text-left">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Popular Searches */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mr-1">
              Popular:
            </span>
            {POPULAR_SEARCHES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSearch(item)}
                className="rounded-full border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-obsidian-900/70 px-3 py-1 text-xs text-zinc-700 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 space-y-16">
        {/* VEHICLE CATEGORIES */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Compass className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl font-bold">Browse by Vehicle Category</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', ...VEHICLE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-black shadow'
                    : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 text-zinc-600 dark:text-zinc-300 hover:border-amber-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* FEATURED LEGENDARY CARS */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-2xl font-bold">Featured Legendary Machines</h2>
              <p className="text-sm text-zinc-500">
                Curated historical dossiers ready to inspect, compare, or expand with live AI search.
              </p>
            </div>
          </div>

          {visibleFeatured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleFeatured.map((vehicle) => (
                <VehicleCard
                  key={vehicle.slug}
                  vehicle={vehicle}
                  onAddCompare={handleCompareShortcut}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center">
              <p className="text-sm text-zinc-500">
                No pre-loaded featured vehicles in <strong>{selectedCategory}</strong>.
              </p>
              <button
                type="button"
                onClick={() => handleSearch(`Best iconic ${selectedCategory} model`)}
                className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400"
              >
                Ask AI Encyclopedia for a {selectedCategory} Dossier
              </button>
            </div>
          )}
        </section>

        {/* TRENDING CARS */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Flame className="h-5 w-5 text-orange-500" />
            <h2 className="text-xl font-bold">Trending Research Queries</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRENDING_QUERIES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => handleSearch(t.name)}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-4 text-left hover:border-amber-500 transition-colors"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                    {t.category} · {t.tag}
                  </div>
                  <div className="mt-1 font-bold text-sm">{t.name}</div>
                </div>
                <span className="text-xs font-semibold text-zinc-400">Open →</span>
              </button>
            ))}
          </div>
        </section>

        {/* RECENTLY VIEWED */}
        {recentlyViewed.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-5">
              <Clock className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-bold">Recently Viewed Vehicles</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentlyViewed.slice(0, 4).map((item) => (
                <button
                  key={item.vehicle_slug}
                  type="button"
                  onClick={() =>
                    navigate(`/vehicle/${item.vehicle_slug}`, {
                      state: { vehicle: item.snapshot },
                    })
                  }
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-4 text-left hover:border-amber-500 transition-colors"
                >
                  <div className="text-xs text-amber-500 font-semibold">
                    {item.manufacturer || 'Vehicle'}
                  </div>
                  <div className="mt-1 font-bold text-sm truncate">{item.vehicle_name}</div>
                  <div className="mt-1 text-[11px] text-zinc-500">{item.category}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* AUTOMOTIVE MANUFACTURERS */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Building2 className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl font-bold">Automotive Manufacturers</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {MANUFACTURERS.map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => handleSearch(`Flagship ${m.name} sports car`)}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-4 text-left hover:border-amber-500 transition-colors"
              >
                <div className="font-bold text-sm">{m.name}</div>
                <div className="text-[11px] text-amber-500 font-medium">{m.country}</div>
                <p className="mt-1.5 text-xs text-zinc-500 line-clamp-2">{m.heritage}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}