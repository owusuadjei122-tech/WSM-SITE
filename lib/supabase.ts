import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const configuredAdminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((value: string) => value.trim().toLowerCase())
  .filter(Boolean);
const fallbackAdminEmails = ['wellofsalvation@gmail.com', 'theolencer@gmail.com'];
const adminEmails = Array.from(new Set([
  ...fallbackAdminEmails,
  ...configuredAdminEmails,
]));
const adminBypass = String(import.meta.env.VITE_ADMIN_BYPASS || '').toLowerCase() === 'true';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient => {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
    );
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }

  return client;
};

const parseJwt = (token?: string | null): Record<string, any> | null => {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(normalized)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const getCurrentUserRole = async (): Promise<string | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data } = await supabase.auth.getSession();
  const claims = parseJwt(data.session?.access_token);
  return (
    (claims?.app_metadata?.role as string | undefined) ||
    (claims?.user_metadata?.role as string | undefined) ||
    (claims?.role as string | undefined) ||
    null
  );
};

export const hasAuthenticatedSession = async (): Promise<boolean> => {
  if (!isSupabaseConfigured) return false;
  const supabase = getSupabaseClient();
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session?.access_token);
};

export const isCurrentUserAdmin = async (): Promise<boolean> => {
  if (adminBypass) return true;
  if (!isSupabaseConfigured) return false;

  const supabase = getSupabaseClient();
  const [{ data: sessionData }, { data: userData }] = await Promise.all([
    supabase.auth.getSession(),
    supabase.auth.getUser(),
  ]);

  const claims = parseJwt(sessionData.session?.access_token);
  const role =
    (claims?.app_metadata?.role as string | undefined) ||
    (claims?.user_metadata?.role as string | undefined) ||
    (claims?.role as string | undefined);
  if (role === 'admin') return true;

  const email =
    userData.user?.email?.toLowerCase() ||
    (claims?.email as string | undefined)?.toLowerCase() ||
    '';
  return !!email && adminEmails.includes(email);
};

export const getAdminAuthDebug = async () => {
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      bypass: adminBypass,
      email: null,
      role: null,
      allowedEmails: adminEmails,
      hasSession: false,
    };
  }

  const supabase = getSupabaseClient();
  const [{ data: sessionData }, { data: userData }] = await Promise.all([
    supabase.auth.getSession(),
    supabase.auth.getUser(),
  ]);

  const claims = parseJwt(sessionData.session?.access_token);
  return {
    configured: true,
    bypass: adminBypass,
    email:
      userData.user?.email ||
      (claims?.email as string | undefined) ||
      null,
    role:
      (claims?.app_metadata?.role as string | undefined) ||
      (claims?.user_metadata?.role as string | undefined) ||
      (claims?.role as string | undefined) ||
      null,
    allowedEmails: adminEmails,
    hasSession: Boolean(sessionData.session?.access_token),
  };
};
