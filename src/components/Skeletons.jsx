import React from 'react';

export function DossierSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800/80" />
        <div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800/80" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="h-24 rounded-xl bg-zinc-200 dark:bg-zinc-800/70" />
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="h-80 rounded-2xl bg-zinc-200 dark:bg-zinc-900 border border-zinc-800" />
      ))}
    </div>
  );
}