import { useState } from 'react';
import { FEATURED_VEHICLES } from '../data/catalog';
import { searchVehicleDossier } from '../services/api';
import { recordSearchHistory } from '../services/garageService';
import { useAuth } from './useAuth';

export function useVehicleSearch() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const findLocalMatch = (queryOrSlug) => {
    const needle = String(queryOrSlug || '').toLowerCase().trim();
    return FEATURED_VEHICLES.find(
      (v) => v.slug === needle || v.overview.fullName.toLowerCase() === needle
    );
  };

  const executeSearch = async (query, { forceLive = false } = {}) => {
    setLoading(true);
    setError(null);

    try {
      if (!forceLive) {
        const curated = findLocalMatch(query);
        if (curated) {
          await recordSearchHistory(user?.id, query, curated).catch(() => {});
          return curated;
        }
      }

      const vehicle = await searchVehicleDossier(query);
      try {
        sessionStorage.setItem(`veloce_vehicle_${vehicle.slug}`, JSON.stringify(vehicle));
      } catch {
        // ignore storage errors
      }
      await recordSearchHistory(user?.id, query, vehicle).catch(() => {});
      return vehicle;
    } catch (err) {
      setError(err.message || 'Search failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { executeSearch, loading, error, setError };
}