import React, { useState } from 'react';
import { AlertCircle, Mail, Lock, User, CheckCircle2, Chrome } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function AuthPanel({ onSuccess }) {
  const {
    isConfigured,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
  } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmail({ email, password });
        onSuccess?.();
      } else if (mode === 'register') {
        const res = await signUpWithEmail({ email, password, fullName });
        if (res?.session) {
          onSuccess?.();
        } else {
          setNotice(
            'Account created! Check your email inbox to confirm your address before signing in.'
          );
        }
      } else if (mode === 'reset') {
        await sendPasswordReset(email);
        setNotice('Password reset link sent. Check your inbox and follow the instructions.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-900 p-6 sm:p-8 shadow-2xl">
      <div className="text-center mb-6">
        <div className="text-xl font-extrabold">
          VELOCE<span className="text-amber-500">VAULT</span> Account
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Sync your Garage, saved collections, and comparison reports via Supabase.
        </p>
      </div>

      {!isConfigured && (
        <div className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-300 flex gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <strong>Supabase not configured:</strong> Set <code>SUPABASE_URL</code> and{' '}
            <code>SUPABASE_ANON_KEY</code> in Vercel Environment Variables and redeploy to enable login.
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-400">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-400 flex gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 dark:bg-obsidian-950 p-1 mb-5 text-xs font-semibold">
        {['login', 'register', 'reset'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setMode(tab);
              setError(null);
              setNotice(null);
            }}
            className={`rounded-lg py-2 capitalize transition-colors ${
              mode === tab
                ? 'bg-amber-500 text-black'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {tab === 'reset' ? 'Reset' : tab}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label className="block text-xs font-medium mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ayrton Senna"
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent pl-9 pr-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="driver@velocevault.app"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent pl-9 pr-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {mode !== 'reset' && (
          <div>
            <label className="block text-xs font-medium mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent pl-9 pr-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !isConfigured}
          className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-2.5 text-sm font-bold text-black hover:from-amber-400 hover:to-orange-500 disabled:opacity-50"
        >
          {loading
            ? 'Processing...'
            : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Create Account'
                : 'Send Password Reset Email'}
        </button>
      </form>

      {mode !== 'reset' && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span>OR</span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <button
            type="button"
            disabled={!isConfigured}
            onClick={async () => {
              setError(null);
              try {
                await signInWithGoogle();
              } catch (err) {
                setError(err.message);
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 py-2.5 text-sm font-medium hover:border-amber-500 disabled:opacity-50 transition-colors"
          >
            <Chrome className="h-4 w-4 text-amber-500" />
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}