import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GitCompare, Plus, Trash2, Loader2, Save, Check, AlertCircle } from 'lucide-react';
import { compareVehiclesApi } from '../services/api';
import { FEATURED_VEHICLES } from '../data/catalog';
import { ComparisonCharts } from '../components/ComparisonCharts';
import { VerificationBadge } from '../components/VerificationBadge';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';

export function ComparePage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { saveComparison } = useGarage();

  const [slots, setSlots] = useState([
    'Porsche 911 GT3 RS (992)',
    'Ferrari F40',
  ]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    const addParam = searchParams.get('add');
    if (addParam) {
      setSlots((prev) => {
        if (prev.includes(addParam)) return prev;
        if (prev.length < 3) return [...prev, addParam];
        return [prev[0], prev[1], addParam];
      });
    }
  }, [searchParams]);

  const handleSlotChange = (index, value) => {
    setSlots((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const addThirdSlot = () => {
    if (slots.length < 3) {
      setSlots((prev) => [...prev, 'McLaren F1']);
    }
  };

  const removeSlot = (index) => {
    if (slots.length > 2) {
      setSlots((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const runComparison = async (e) => {
    e?.preventDefault();
    const valid = slots.map((s) => s.trim()).filter((s) => s.length >= 2);
    if (valid.length < 2) {
      setError('Enter at least 2 vehicle names to compare.');
      return;
    }

    setLoading(true);
    setError(null);
    setSavedNotice('');
    try {
      const result = await compareVehiclesApi(valid);
      setComparison(result);
    } catch (err) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!comparison) return;
    try {
      await saveComparison(comparison);
      setSavedNotice('Comparison saved to My Garage.');
    } catch (err) {
      setError(err.message);
    }
  };

  const rowSpecs = [
    ['Engine', 'engine'],
    ['Horsepower', 'horsepower'],
    ['Torque', 'torque'],
    ['Top Speed', 'topSpeed'],
    ['0–100 km/h', 'acceleration'],
    ['Weight', 'weight'],
    ['Transmission', 'transmission'],
    ['Drivetrain', 'drivetrain'],
    ['Original Price', 'originalPrice'],
    ['Market Valuation', 'marketValuation'],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500">
          <GitCompare className="h-4 w-4" /> Engineering Benchmark Tool
        </div>
        <h1 className="mt-1 text-3xl font-extrabold">Vehicle Comparison Studio</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Compare up to three machines side-by-side across powertrain output, telemetry charts, and market valuations.
        </p>
      </div>

      {/* Selector Form */}
      <form
        onSubmit={runComparison}
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {slots.map((slot, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                <span>Vehicle #{idx + 1}</span>
                {slots.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(idx)}
                    className="text-red-400 hover:text-red-300 inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                list="veloce-vehicle-presets"
                value={slot}
                onChange={(e) => handleSlotChange(idx, e.target.value)}
                placeholder="Enter vehicle name..."
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        <datalist id="veloce-vehicle-presets">
          {FEATURED_VEHICLES.map((v) => (
            <option key={v.slug} value={v.overview.fullName} />
          ))}
        </datalist>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {slots.length < 3 ? (
            <button
              type="button"
              onClick={addThirdSlot}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-amber-500"
            >
              <Plus className="h-4 w-4" /> Add 3rd Vehicle
            </button>
          ) : (
            <span className="text-xs text-zinc-500">Maximum 3 vehicles selected</span>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-2.5 text-sm font-bold text-black hover:from-amber-400 hover:to-orange-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Running Telemetry Analysis...
              </>
            ) : (
              <>
                <GitCompare className="h-4 w-4" /> Compare Vehicles
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {comparison && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold">{comparison.title}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{comparison.summary}</p>
              {comparison.epistemicNote && (
                <p className="mt-2 text-xs text-zinc-500 italic">{comparison.epistemicNote}</p>
              )}
            </div>
            {user && (
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-amber-500/20"
              >
                {savedNotice ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                {savedNotice || 'Save to Garage'}
              </button>
            )}
          </div>

          <ComparisonCharts vehicles={comparison.vehicles || []} />

          {/* Matrix Table */}
          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-950">
                <tr>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Specification
                  </th>
                  {(comparison.vehicles || []).map((v) => (
                    <th key={v.fullName} className="p-4 font-bold">
                      <div>{v.fullName}</div>
                      <div className="mt-1">
                        <VerificationBadge status={v.valuationStatus || 'estimate'} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {rowSpecs.map(([label, key]) => (
                  <tr key={key}>
                    <td className="p-4 text-xs font-semibold uppercase text-zinc-500">{label}</td>
                    {(comparison.vehicles || []).map((v) => (
                      <td key={v.fullName + key} className="p-4 text-zinc-800 dark:text-zinc-200">
                        {v[key] || 'Not documented'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}