import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getSupabaseClient, isCurrentUserAdmin, isSupabaseConfigured } from '../lib/supabase';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-8 space-y-4">
          <h1 className="text-2xl font-black text-amber-900 dark:text-amber-100">Admin login unavailable</h1>
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Supabase is not configured. To enable the admin login, add these environment variables in your Vercel project settings:
          </p>
          <ul className="text-sm text-amber-800 dark:text-amber-200 list-disc list-inside space-y-1">
            <li><code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_SUPABASE_URL</code></li>
            <li><code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_SUPABASE_ANON_KEY</code></li>
            <li><code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">VITE_ADMIN_EMAILS</code> (your admin email)</li>
          </ul>
          <p className="text-sm text-amber-800 dark:text-amber-200">
            After adding them, redeploy the project. You also need to create a user in Supabase Authentication with that email and a password.
          </p>
        </div>
      </div>
    );
  }

  const from = (location.state as any)?.from?.pathname || '/admin/dashboard';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) throw signInError;

      const isAdmin = await isCurrentUserAdmin();
      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error('Access denied. Admin role required.');
      }

      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-20">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-4 shadow-sm">
        <h1 className="text-2xl font-black">Admin Login</h1>
        <p className="text-sm text-gray-500">Sign in to manage church programs and featured content.</p>

        {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border-slate-300"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border-slate-300"
          required
        />

        <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-60">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
};

export default Login;
