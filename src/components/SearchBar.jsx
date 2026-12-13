import React, { useMemo, useState } from 'react';
import { Search, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { FEATURED_VEHICLES, POPULAR_SEARCHES } from '../data/catalog';

export function SearchBar({ onSearch, loading = false, placeholder = 'Search any vehicle (e.g., Ferrari F40, Porsche 911 GT3 RS, Honda NSX NA1)...' }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = [
      ...FEATURED_VEHICLES.map((v) => v.overview.fullName),
      ...POPULAR_SEARCHES,
    ];
    const unique = Array.from(new Set(pool));
    if (!q) return unique.slice(0, 6);
    return unique.filter((item) => item.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    setFocused(false);
    onSearch(query.trim());
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center rounded-2xl border border-zinc-300 dark:border-zinc-700/80 bg-white/95 dark:bg-obsidian-900/95 p-2 shadow-xl dark:shadow-amberGlow backdrop-blur-md focus-within:border-amber-500 transition-colors">
          <Search className="ml-3 h-5 w-5 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Search vehicle encyclopedia"
            className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || query.trim().length < 2}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 sm:px-5 py-2.5 text-sm font-semibold text-black hover:from-amber-400 hover:to-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Indexing...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">AI Dossier</span>
                <ArrowRight className="h-4 w-4 sm:hidden" />
              </>
            )}
          </button>
        </div>
      </form>

      {focused && suggestions.length > 0 && (
        <div className="absolute z-30 mt-2 w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-2 shadow-2xl">
          <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {query.trim() ? 'Matching Vehicles' : 'Live Suggestions'}
          </div>
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              onMouseDown={() => {
                setQuery(item);
                setFocused(false);
                onSearch(item);
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-obsidian-800 transition-colors"
            >
              <span>{item}</span>
              <span className="text-xs text-amber-500 font-medium">Open Dossier →</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}