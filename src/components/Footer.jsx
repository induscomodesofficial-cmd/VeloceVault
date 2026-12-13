import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#070709] py-10 mt-16">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="text-sm font-extrabold tracking-tight">
            VELOCE<span className="text-amber-500">VAULT</span> 2.0
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Every Machine Has a Story. · Factory specifications and market estimates are explicitly separated.
          </p>
        </div>
        <div className="flex flex-wrap gap-5 text-xs text-zinc-500">
          <Link to="/" className="hover:text-amber-500">Encyclopedia</Link>
          <Link to="/compare" className="hover:text-amber-500">Comparison Studio</Link>
          <Link to="/garage" className="hover:text-amber-500">My Garage</Link>
          <Link to="/auth" className="hover:text-amber-500">Account</Link>
        </div>
      </div>
    </footer>
  );
}