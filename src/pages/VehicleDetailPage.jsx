import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  GitCompare,
  RefreshCw,
  ShieldCheck,
  History,
  DollarSign,
  Cpu,
  AlertCircle,
  Check,
} from 'lucide-react';
import { FEATURED_VEHICLES } from '../data/catalog';
import { useVehicleSearch } from '../hooks/useVehicleSearch';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { recordRecentlyViewed } from '../services/garageService';
import { VehicleGallery } from '../components/VehicleGallery';
import { VerificationBadge } from '../components/VerificationBadge';
import { DossierSkeleton } from '../components/Skeletons';

export function VehicleDetailPage({ onSelectVehicle }) {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favorites, toggleFavorite } = useGarage();
  const { executeSearch, loading, error } = useVehicleSearch();

  const [vehicle, setVehicle] = useState(() => {
    if (location.state?.vehicle) return location.state.vehicle;
    const curated = FEATURED_VEHICLES.find((v) => v.slug === slug);
    if (curated) return curated;
    try {
      const cached = sessionStorage.getItem(`veloce_vehicle_${slug}`);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [collectionName, setCollectionName] = useState('Favorites');
  const [favMessage, setFavMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (vehicle && vehicle.slug === slug) {
        onSelectVehicle?.(vehicle);
        recordRecentlyViewed(user?.id, vehicle).catch(() => {});
        return;
      }

      const curated = FEATURED_VEHICLES.find((v) => v.slug === slug);
      if (curated) {
        if (!active) return;
        setVehicle(curated);
        onSelectVehicle?.(curated);
        recordRecentlyViewed(user?.id, curated).catch(() => {});
        return;
      }

      try {
        const fetched = await executeSearch(slug.replace(/-/g, ' '));
        if (!active) return;
        setVehicle(fetched);
        onSelectVehicle?.(fetched);
        recordRecentlyViewed(user?.id, fetched).catch(() => {});
      } catch {
        // handled via error state
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleRefreshLiveDossier = async () => {
    if (!vehicle?.overview?.fullName) return;
    try {
      const fresh = await executeSearch(vehicle.overview.fullName, { forceLive: true });
      setVehicle(fresh);
      onSelectVehicle?.(fresh);
    } catch {
      // handled by hook
    }
  };

  const handleSaveFavorite = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      await toggleFavorite(vehicle, collectionName);
      setFavMessage(`Updated "${collectionName}" in your Garage.`);
      setTimeout(() => setFavMessage(''), 3000);
    } catch (err) {
      setFavMessage(err.message);
    }
  };

  if (loading && !vehicle) return <DossierSkeleton />;

  if (error && !vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-red-400 space-y-3">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="h-5 w-5" /> Unable to load vehicle dossier
          </div>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!vehicle) return null;

  const { overview = {}, technicalSpecs = {}, history = {}, ownership = {}, valuation = {} } = vehicle;
  const isSaved = favorites.some(
    (f) => f.vehicle_slug === vehicle.slug && f.collection_name === collectionName
  );

  const specRows = [
    ['Engine Configuration', technicalSpecs.engineConfiguration],
    ['Displacement', technicalSpecs.displacement],
    ['Cylinders', technicalSpecs.cylinders],
    ['Horsepower', technicalSpecs.horsepower],
    ['Torque', technicalSpecs.torque],
    ['Forced Induction', technicalSpecs.turbocharger],
    ['Transmission', technicalSpecs.transmission],
    ['Drivetrain', technicalSpecs.drivetrain],
    ['Fuel Type', technicalSpecs.fuelType],
    ['Fuel Economy', technicalSpecs.fuelEconomy],
    ['Weight', technicalSpecs.weight],
    ['Top Speed', technicalSpecs.topSpeed],
    ['0–100 km/h', technicalSpecs.acceleration0to100],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-10">
      {/* HEADER OVERVIEW */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-500">
                {overview.category || 'Automotive Dossier'}
              </span>
              <span className="text-xs font-medium text-zinc-500">
                {overview.manufacturer} · {overview.country} · Launch {overview.launchYear || 'N/A'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              {overview.fullName}
            </h1>
            <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
              <span><strong>Model:</strong> {overview.model}</span>
              <span><strong>Generation:</strong> {overview.generation || 'N/A'}</span>
              <span><strong>Production:</strong> {overview.productionYears || 'N/A'}</span>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed pt-1">
              {overview.description}
            </p>
            {vehicle.dataIntegrityNotice && (
              <p className="text-xs text-zinc-500 italic pt-1">{vehicle.dataIntegrityNotice}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 shrink-0">
            <div className="flex gap-2">
              <select
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs font-medium"
              >
                <option value="Favorites" className="bg-zinc-900">Favorites</option>
                <option value="Track Weapons" className="bg-zinc-900">Track Weapons</option>
                <option value="Dream Garage" className="bg-zinc-900">Dream Garage</option>
                <option value="Collector Watchlist" className="bg-zinc-900">Collector Watchlist</option>
              </select>
              <button
                type="button"
                onClick={handleSaveFavorite}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  isSaved
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-amber-500 text-black hover:bg-amber-400'
                }`}
              >
                {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {isSaved ? 'Saved' : 'Save to Garage'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/compare?add=${encodeURIComponent(overview.fullName)}`)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-amber-500 transition-colors"
            >
              <GitCompare className="h-4 w-4 text-amber-500" /> Add to Comparison Studio
            </button>

            <button
              type="button"
              onClick={handleRefreshLiveDossier}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-amber-500 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-amber-500' : ''}`} />
              Fetch Live AI + 6-Angle Gallery
            </button>

            {favMessage && <span className="text-[11px] text-amber-500">{favMessage}</span>}
          </div>
        </div>
      </div>

      {/* GALLERY */}
      <VehicleGallery
        vehicleName={overview.fullName}
        gallery={vehicle.gallery}
        heroImageUrl={vehicle.heroImageUrl}
      />

      {/* TECHNICAL SPECIFICATIONS */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl font-bold">Technical Specifications</h2>
          </div>
          <VerificationBadge status={technicalSpecs.verificationStatus} />
        </div>
        {technicalSpecs.verificationNote && (
          <p className="mb-4 text-xs text-zinc-500">{technicalSpecs.verificationNote}</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {specRows.map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50 dark:bg-obsidian-950 p-3.5"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {label}
              </div>
              <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {value || 'Not publicly documented'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HISTORY + OWNERSHIP + VALUATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* HISTORY */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-bold">Engineering History & Lineage</h2>
            </div>
            <VerificationBadge status={history.verificationStatus} />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase text-zinc-500">Origin</div>
            <p className="text-sm mt-0.5">{history.origin || 'Not documented'}</p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase text-zinc-500">Development Story</div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
              {history.developmentStory}
            </p>
          </div>
          {Array.isArray(history.generations) && history.generations.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase text-zinc-500 mb-1.5">Generations</div>
              <div className="flex flex-wrap gap-2">
                {history.generations.map((g) => (
                  <span
                    key={g}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-xs"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}
          {Array.isArray(history.historicalMilestones) && history.historicalMilestones.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase text-zinc-500 mb-1.5">Milestones</div>
              <ul className="list-disc pl-5 space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                {history.historicalMilestones.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {Array.isArray(history.specialEditions) && history.specialEditions.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase text-zinc-500 mb-1.5">
                Special Editions
              </div>
              <div className="flex flex-wrap gap-2">
                {history.specialEditions.map((se) => (
                  <span
                    key={se}
                    className="rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 text-xs font-medium"
                  >
                    {se}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* OWNERSHIP & VALUATION */}
        <div className="space-y-8">
          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold">Ownership & Provenance</h2>
              </div>
              <VerificationBadge status={ownership.verificationStatus} />
            </div>
            <div className="text-sm space-y-3 text-zinc-600 dark:text-zinc-300">
              <div>
                <strong className="text-zinc-900 dark:text-white">Manufacturer:</strong>{' '}
                {ownership.manufacturer || overview.manufacturer}
              </div>
              <div>
                <strong className="text-zinc-900 dark:text-white">Publicly Documented Ownership:</strong>
                <ul className="list-disc pl-5 mt-1">
                  {(ownership.publiclyDocumentedOwnership || ['Not publicly documented']).map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong className="text-zinc-900 dark:text-white">Museum Records:</strong>
                <ul className="list-disc pl-5 mt-1">
                  {(ownership.museumRecords || ['Not publicly documented']).map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong className="text-zinc-900 dark:text-white">Auction Records:</strong>
                <ul className="list-disc pl-5 mt-1">
                  {(ownership.auctionRecords || ['Not publicly documented']).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong className="text-zinc-900 dark:text-white">Provenance Notes:</strong>{' '}
                {ownership.provenance}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold">Valuation & Market Intelligence</h2>
              </div>
              <VerificationBadge status={valuation.verificationStatus || 'estimate'} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-950 p-3.5 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[11px] uppercase text-zinc-500 font-semibold">Original Price</div>
                <div className="mt-1 text-sm font-bold">{valuation.originalPrice || 'N/A'}</div>
              </div>
              <div className="rounded-xl bg-amber-500/10 p-3.5 border border-amber-500/30">
                <div className="text-[11px] uppercase text-amber-500 font-semibold">
                  Estimated Market Price
                </div>
                <div className="mt-1 text-sm font-bold text-amber-400">
                  {valuation.estimatedMarketPrice || 'Estimate unavailable'}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-950 p-3.5 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[11px] uppercase text-zinc-500 font-semibold">
                  Currency & Region
                </div>
                <div className="mt-1 text-sm font-medium">
                  {valuation.currency || 'USD'} · {valuation.region || 'Global'}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-950 p-3.5 border border-zinc-100 dark:border-zinc-800">
                <div className="text-[11px] uppercase text-zinc-500 font-semibold">
                  Valuation Date
                </div>
                <div className="mt-1 text-sm font-medium">{valuation.valuationDate || 'Current'}</div>
              </div>
            </div>
            {valuation.valuationBasis && (
              <p className="text-xs text-zinc-500">{valuation.valuationBasis}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}