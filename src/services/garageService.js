import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LOCAL_RECENT_KEY = 'velocevault_local_recently_viewed';
const LOCAL_SEARCH_KEY = 'velocevault_local_search_history';

function readLocalArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalArray(key, items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchGarageData(userId) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    return {
      favorites: [],
      recentlyViewed: readLocalArray(LOCAL_RECENT_KEY),
      searchHistory: readLocalArray(LOCAL_SEARCH_KEY),
      comparisons: [],
      source: 'local',
    };
  }

  const [favRes, recentRes, searchRes, compRes] = await Promise.all([
    supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('recently_viewed')
      .select('*')
      .eq('user_id', userId)
      .order('viewed_at', { ascending: false })
      .limit(12),
    supabase
      .from('search_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('vehicle_comparisons')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  return {
    favorites: favRes.data || [],
    recentlyViewed: recentRes.data || [],
    searchHistory: searchRes.data || [],
    comparisons: compRes.data || [],
    source: 'supabase',
  };
}

export async function recordRecentlyViewed(userId, vehicle) {
  if (!vehicle?.slug || !vehicle?.overview?.fullName) return;

  const entry = {
    vehicle_slug: vehicle.slug,
    vehicle_name: vehicle.overview.fullName,
    manufacturer: vehicle.overview.manufacturer || null,
    category: vehicle.overview.category || null,
    hero_image_url: vehicle.heroImageUrl || null,
    snapshot: vehicle,
    viewed_at: new Date().toISOString(),
  };

  if (!userId || !isSupabaseConfigured || !supabase) {
    const existing = readLocalArray(LOCAL_RECENT_KEY).filter(
      (i) => i.vehicle_slug !== entry.vehicle_slug
    );
    writeLocalArray(LOCAL_RECENT_KEY, [entry, ...existing].slice(0, 10));
    return;
  }

  await supabase
    .from('recently_viewed')
    .upsert({ user_id: userId, ...entry }, { onConflict: 'user_id,vehicle_slug' });
}

export async function recordSearchHistory(userId, query, matchedVehicle = null) {
  if (!query) return;
  const entry = {
    query,
    matched_vehicle_slug: matchedVehicle?.slug || null,
    matched_vehicle_name: matchedVehicle?.overview?.fullName || null,
    created_at: new Date().toISOString(),
  };

  if (!userId || !isSupabaseConfigured || !supabase) {
    const existing = readLocalArray(LOCAL_SEARCH_KEY).filter((i) => i.query !== query);
    writeLocalArray(LOCAL_SEARCH_KEY, [entry, ...existing].slice(0, 15));
    return;
  }

  await supabase.from('search_history').insert({ user_id: userId, ...entry });
}

export async function addFavoriteVehicle(userId, vehicle, collectionName = 'Favorites') {
  if (!userId || !isSupabaseConfigured || !supabase) {
    throw new Error('Sign in to save vehicles to your cloud Garage.');
  }

  const { data, error } = await supabase
    .from('favorites')
    .upsert(
      {
        user_id: userId,
        vehicle_slug: vehicle.slug,
        vehicle_name: vehicle.overview.fullName,
        manufacturer: vehicle.overview.manufacturer || null,
        category: vehicle.overview.category || null,
        hero_image_url: vehicle.heroImageUrl || null,
        collection_name: collectionName.trim() || 'Favorites',
        snapshot: vehicle,
      },
      { onConflict: 'user_id,vehicle_slug,collection_name' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeFavoriteVehicle(userId, favoriteId) {
  if (!userId || !isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('id', favoriteId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function saveComparisonRecord(userId, comparison) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    throw new Error('Sign in to save comparison reports to your Garage.');
  }

  const { data, error } = await supabase
    .from('vehicle_comparisons')
    .insert({
      user_id: userId,
      title: comparison.title || 'Vehicle Comparison',
      vehicle_slugs: (comparison.vehicles || []).map((v) => v.slug || v.fullName),
      vehicle_names: (comparison.vehicles || []).map((v) => v.fullName),
      comparison_data: comparison,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteComparisonRecord(userId, comparisonId) {
  if (!userId || !isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('vehicle_comparisons')
    .delete()
    .eq('id', comparisonId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function clearSearchHistory(userId) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    writeLocalArray(LOCAL_SEARCH_KEY, []);
    return;
  }
  const { error } = await supabase.from('search_history').delete().eq('user_id', userId);
  if (error) throw error;
}
