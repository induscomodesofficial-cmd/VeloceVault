import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  Search,
  GitCompare,
  User,
  Trash2,
  FolderHeart,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { useTheme } from '../lib/theme';

export function GaragePage() {
  const { user, profile, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const {
    favorites,
    recentlyViewed,
    searchHistory,
    comparisons,
    loading,
    removeFavorite,
    removeComparison,
    wipeSearchHistory,
  } = useGarage();

  const [activeTab, setActiveTab] = useState('favorites');
  const [selectedCollection, setSelectedCollection] = useState('All');
  const [fullNameInput, setFullNameInput] = useState(profile?.full_name || '');
  const [profileSaved, setProfileSaved] = useState('');

  const collections = [
    'All',
    ...Array.from(new Set(favorites.map((f) => f.collection_name || 'Favorites'))),
  ];

  const filteredFavorites =
    selectedCollection === 'All'
      ? favorites
      : favorites.filter((f) => f.collection_name === selectedCollection);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    await updateProfile({ full_name: fullNameInput, preferred_theme: theme });
    setProfileSaved('Profile & theme preference saved to Supabase.');
    setTimeout(() => setProfileSaved(''), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
            Synced Cloud Vault
          </div>
          <h1 className="text-3xl font-extrabold">My Garage</h1>
          <p className="text-sm text-zinc-500">Signed in as {user?.email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'favorites', label: `Collections (${favorites.length})`, icon: Bookmark },
            { id: 'recent', label: `Recently Viewed (${recentlyViewed.length})`, icon: Clock },
            { id: 'searches', label: `Search History (${searchHistory.length})`, icon: Search },
            { id: 'comparisons', label: `Comparisons (${comparisons.length})`, icon: GitCompare },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-black'
                    : 'border border-zinc-200 dark:border-zinc-800 hover:border-amber-500'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && <div className="text-sm text-zinc-500">Synchronizing Supabase Garage...</div>}

      {/* FAVORITES & COLLECTIONS */}
      {activeTab === 'favorites' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <FolderHeart className="h-4 w-4 text-amber-500" />
            {collections.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setSelectedCollection(col)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  selectedCollection === col
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500'
                }`}
              >
                {col}
              </button>
            ))}
          </div>

          {filteredFavorites.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center text-sm text-zinc-500">
              No saved vehicles in this collection yet. Open any vehicle dossier and click{' '}
              <strong>Save to Garage</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFavorites.map((fav) => (
                <div
                  key={fav.id}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-4 flex items-center justify-between gap-3"
                >
                  <Link
                    to={`/vehicle/${fav.vehicle_slug}`}
                    state={{ vehicle: fav.snapshot }}
                    className="min-w-0 flex-1"
                  >
                    <div className="text-[11px] font-semibold uppercase text-amber-500">
                      {fav.collection_name}
                    </div>
                    <div className="font-bold truncate hover:text-amber-500">{fav.vehicle_name}</div>
                    <div className="text-xs text-zinc-500">{fav.manufacturer}</div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFavorite(fav.id)}
                    className="rounded-lg p-2 text-zinc-400 hover:text-red-400"
                    title="Remove from collection"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RECENTLY VIEWED */}
      {activeTab === 'recent' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentlyViewed.length === 0 ? (
            <div className="col-span-full text-sm text-zinc-500">No recently viewed dossiers yet.</div>
          ) : (
            recentlyViewed.map((item) => (
              <Link
                key={item.vehicle_slug}
                to={`/vehicle/${item.vehicle_slug}`}
                state={{ vehicle: item.snapshot }}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-4 hover:border-amber-500"
              >
                <div className="text-xs text-amber-500 font-semibold">{item.manufacturer}</div>
                <div className="font-bold mt-1">{item.vehicle_name}</div>
                <div className="text-xs text-zinc-500 mt-1">
                  Viewed {new Date(item.viewed_at).toLocaleDateString()}
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* SEARCH HISTORY */}
      {activeTab === 'searches' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            {searchHistory.length > 0 && (
              <button
                type="button"
                onClick={wipeSearchHistory}
                className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear Search History
              </button>
            )}
          </div>
          {searchHistory.length === 0 ? (
            <div className="text-sm text-zinc-500">Your search history is empty.</div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900">
              {searchHistory.map((s) => (
                <div key={s.id || s.created_at} className="flex items-center justify-between p-4 text-sm">
                  <div>
                    <span className="font-semibold">{s.query}</span>
                    {s.matched_vehicle_name && (
                      <span className="ml-2 text-xs text-amber-500">→ {s.matched_vehicle_name}</span>
                    )}
                  </div>
                  <span className="text-xs text-zinc-500">
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SAVED COMPARISONS */}
      {activeTab === 'comparisons' && (
        <div className="space-y-4">
          {comparisons.length === 0 ? (
            <div className="text-sm text-zinc-500">
              No saved comparisons yet. Create one in the Comparison Studio.
            </div>
          ) : (
            comparisons.map((comp) => (
              <div
                key={comp.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold">{comp.title}</div>
                  <div className="text-xs text-zinc-500 mt-1">
                    {(comp.vehicle_names || []).join(' vs ')} ·{' '}
                    {new Date(comp.created_at).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeComparison(comp.id)}
                  className="rounded-lg p-2 text-zinc-400 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* USER PROFILE */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleProfileSave}
          className="max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">Driver Profile & Preferences</h2>
          <div>
            <label className="block text-xs font-medium mb-1.5">Display Name</label>
            <input
              type="text"
              value={fullNameInput}
              onChange={(e) => setFullNameInput(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Preferred Theme</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm"
            >
              <option value="dark" className="bg-zinc-900">Obsidian Dark</option>
              <option value="light" className="bg-zinc-900">Studio Light</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-black hover:bg-amber-400"
          >
            Save Profile
          </button>
          {profileSaved && (
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> {profileSaved}
            </div>
          )}
        </form>
      )}
    </div>
  );
}