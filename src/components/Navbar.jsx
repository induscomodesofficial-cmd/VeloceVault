import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, Warehouse, GitCompare, Home, LogOut, User } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { useAuth } from '../hooks/useAuth';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
      isActive ? 'text-amber-500' : 'text-zinc-600 dark:text-zinc-300 hover:text-amber-500'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-[#070709]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 font-black text-black text-base shadow">
            V
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight">
              VELOCE<span className="text-amber-500">VAULT</span>
            </div>
            <div className="text-[10px] tracking-widest uppercase text-zinc-500">
              Every Machine Has a Story
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            <Home className="h-4 w-4" /> Encyclopedia
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            <GitCompare className="h-4 w-4" /> Compare Studio
          </NavLink>
          <NavLink to="/garage" className={navLinkClass}>
            <Warehouse className="h-4 w-4" /> My Garage
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-600 dark:text-zinc-300 hover:border-amber-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/garage"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:border-amber-500"
              >
                <User className="h-3.5 w-3.5 text-amber-500" />
                <span className="max-w-[120px] truncate">{user.email}</span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-500 hover:text-red-400"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400 transition-colors"
            >
              Sign In / Join
            </Link>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-950 px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">
            Encyclopedia
          </Link>
          <Link to="/compare" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">
            Compare Studio
          </Link>
          <Link to="/garage" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">
            My Garage
          </Link>
          {user ? (
            <button
              type="button"
              onClick={async () => {
                await signOut();
                setMobileOpen(false);
                navigate('/');
              }}
              className="w-full rounded-xl border border-zinc-700 py-2 text-sm font-medium text-red-400"
            >
              Sign Out ({user.email})
            </button>
          ) : (
            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-xl bg-amber-500 py-2.5 text-center text-sm font-bold text-black"
            >
              Sign In / Create Account
            </Link>
          )}
        </div>
      )}
    </header>
  );
}