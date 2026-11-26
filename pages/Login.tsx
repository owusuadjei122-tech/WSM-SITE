import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getSupabaseClient, isCurrentUserAdmin, isSupabaseConfigured } from '../lib/supabase';

const authErrorMessage = (error: any, fallback: string) => {
  if (error?.message === 'Failed to fetch' || error?.name === 'AuthRetryableFetchError' || error instanceof TypeError) {
    return 'The app cannot reach Supabase. Check your internet connection and confirm VITE_SUPABASE_URL is the correct URL for an active Supabase project.';
  }
  return error?.message || fallback;
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(() => window.location.hash.includes('type=recovery'));
  const [resetSent, setResetSent] = useState(false);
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

  useEffect(() => {
    if (!window.location.hash.includes('type=recovery')) return;

    // Let Supabase consume the recovery token before cleaning it from the URL.
    getSupabaseClient().auth.getSession().then(() => {
      setRecoveryMode(true);
      window.history.replaceState(null, '', `${window.location.pathname}#/login`);
    });
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      if (recoveryMode) {
        if (password.length < 6) throw new Error('Use a password with at least 6 characters.');
        if (password !== confirmPassword) throw new Error('The passwords do not match.');
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setRecoveryMode(false);
        setPassword('');
        setConfirmPassword('');
        setError(null);
        navigate('/login', { replace: true, state: { message: 'Password updated. Sign in with your new password.' } });
        return;
      }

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
      setError(authErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async () => {
    setLoading(true);
    setError(null);
    setResetSent(false);
    try {
      const { error: resetError } = await getSupabaseClient().auth.resetPasswordForEmail(email.trim(), {
        // A root URL lets Supabase process its recovery token before HashRouter handles the URL.
        redirectTo: window.location.origin,
      });
      if (resetError) throw resetError;
      setResetSent(true);
    } catch (err: any) {
      setError(authErrorMessage(err, 'Could not send the password reset email.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-20">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-4 shadow-sm">
        <h1 className="text-2xl font-black">Admin Login</h1>
        <p className="text-sm text-gray-500">
          {recoveryMode ? 'Choose a new password for your admin account.' : 'Sign in to manage church programs and featured content.'}
        </p>

        {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}
        {resetSent && <div className="text-sm text-green-800 bg-green-50 border border-green-200 rounded-lg p-3">If an account exists for that email, Supabase will send a password reset link.</div>}
        {(location.state as any)?.message && !recoveryMode && <div className="text-sm text-green-800 bg-green-50 border border-green-200 rounded-lg p-3">{(location.state as any).message}</div>}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border-slate-300"
          required
        />
        {(recoveryMode || !resetSent) && (
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={recoveryMode ? 'New password (at least 6 characters)' : 'Password'}
            className="w-full rounded-xl border-slate-300"
            required={!recoveryMode && !resetSent}
            minLength={recoveryMode ? 6 : undefined}
          />
        )}

        {recoveryMode && (
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border-slate-300"
            minLength={6}
            required
          />
        )}

        {recoveryMode ? (
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-60">
            {loading ? 'Updating password...' : 'Set New Password'}
          </button>
        ) : (
          <>
            {!resetSent && <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-primary text-white font-bold disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>}
            <button type="button" onClick={sendPasswordReset} disabled={loading || !email.trim()} className="w-full py-2 text-sm font-semibold text-primary disabled:opacity-50">
              {loading ? 'Sending...' : 'Forgot password? Send a reset link'}
            </button>
          </>
        )}
      </form>
    </div>
  );
};

export default Login;
