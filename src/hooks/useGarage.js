import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import {
  addFavoriteVehicle,
  clearSearchHistory,
  deleteComparisonRecord,
  fetchGarageData,
  removeFavoriteVehicle,
  saveComparisonRecord,
} from '../services/garageService';

export function useGarage() {
  const { user } = useAuth();
  const [garage, setGarage] = useState({
    favorites: [],
    recentlyViewed: [],
    searchHistory: [],
    comparisons: [],
    source: 'local',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGarageData(user?.id);
      setGarage(data);
    } catch (err) {
      setError(err.message || 'Failed to sync Garage data.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleFavorite = async (vehicle, collectionName = 'Favorites') => {
    const existing = garage.favorites.find(
      (f) => f.vehicle_slug === vehicle.slug && f.collection_name === collectionName
    );
    if (existing) {
      await removeFavoriteVehicle(user?.id, existing.id);
    } else {
      await addFavoriteVehicle(user?.id, vehicle, collectionName);
    }
    await refresh();
  };

  const removeFavorite = async (id) => {
    await removeFavoriteVehicle(user?.id, id);
    await refresh();
  };

  const saveComparison = async (comparison) => {
    const record = await saveComparisonRecord(user?.id, comparison);
    await refresh();
    return record;
  };

  const removeComparison = async (id) => {
    await deleteComparisonRecord(user?.id, id);
    await refresh();
  };

  const wipeSearchHistory = async () => {
    await clearSearchHistory(user?.id);
    await refresh();
  };

  return {
    ...garage,
    loading,
    error,
    refresh,
    toggleFavorite,
    removeFavorite,
    saveComparison,
    removeComparison,
    wipeSearchHistory,
  };
}