import { LS_SB_SESSION_KEY } from '../constants/brand';
import { getEnv, safeStorageGet, safeStorageRemove, safeStorageSet } from '../utils/storage';

export const SUPABASE_URL = getEnv('VITE_SUPABASE_URL').replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = getEnv('VITE_SUPABASE_ANON_KEY');
export const IS_CLOUD_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function loadSavedSession() {
  try {
    const raw = safeStorageGet(LS_SB_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.access_token && parsed?.user?.id) return parsed;
  } catch { /* ignore */ }
  return null;
}

export function persistSession(session) {
  if (!session) {
    safeStorageRemove(LS_SB_SESSION_KEY);
    return;
  }
  const expiresAt =
    session.expires_at ||
    Math.floor(Date.now() / 1000) + (Number(session.expires_in) || 3600);
  safeStorageSet(LS_SB_SESSION_KEY, JSON.stringify({ ...session, expires_at: expiresAt }));
}

async function sbParseError(res) {
  try {
    const j = await res.json();
    return j.error_description || j.msg || j.message || j.error || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

export const supabaseApi = {
  async signUp({ email, password }) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(await sbParseError(res));
    return res.json();
  },

  async signIn({ email, password }) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(await sbParseError(res));
    return res.json();
  },

  async refresh(refreshToken) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) throw new Error(await sbParseError(res));
    return res.json();
  },

  async signOut(accessToken) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${accessToken}` },
      });
    } catch { /* proceed with local sign-out */ }
  },

  async fetchSchedule(accessToken, userId) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/user_schedules?user_id=eq.${encodeURIComponent(userId)}&select=payload,updated_at`,
      {
        method: 'GET',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${accessToken}` },
      }
    );
    if (!res.ok) throw new Error(await sbParseError(res));
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  },

  async upsertSchedule(accessToken, userId, payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/user_schedules?on_conflict=user_id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({ user_id: userId, payload, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(await sbParseError(res));
    return true;
  },
};