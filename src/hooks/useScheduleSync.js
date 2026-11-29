import { useState, useEffect, useRef, useCallback } from 'react';
import { LS_DATA_KEY } from '../constants/brand';
import { IS_CLOUD_ENABLED, loadSavedSession, persistSession, supabaseApi } from '../services/supabase';
import { loadLocalData, normalizeState, safeStorageSet } from '../utils/storage';

export function useScheduleSync(showToast) {
  const [session, setSession] = useState(() => (IS_CLOUD_ENABLED ? loadSavedSession() : null));
  const [syncStatus, setSyncStatus] = useState(() =>
    IS_CLOUD_ENABLED && loadSavedSession() ? 'syncing' : 'local'
  );
  const [state, setState] = useState(() => loadLocalData());

  const saveTimerRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const getValidSession = useCallback(
    async (activeSession = session) => {
      if (!activeSession || !IS_CLOUD_ENABLED) return null;
      const nowSec = Math.floor(Date.now() / 1000);
      if (activeSession.expires_at && activeSession.expires_at - nowSec > 60) {
        return activeSession;
      }
      if (!activeSession.refresh_token) return activeSession;
      try {
        const refreshed = await supabaseApi.refresh(activeSession.refresh_token);
        const merged = {
          ...activeSession,
          ...refreshed,
          user: refreshed.user || activeSession.user,
          expires_at: Math.floor(Date.now() / 1000) + (Number(refreshed.expires_in) || 3600),
        };
        persistSession(merged);
        setSession(merged);
        return merged;
      } catch {
        persistSession(null);
        setSession(null);
        setSyncStatus('local');
        return null;
      }
    },
    [session]
  );

  const syncFromCloud = useCallback(
    async (targetSession = session, silent = false) => {
      if (!targetSession || !IS_CLOUD_ENABLED) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('syncing');
      try {
        const valid = await getValidSession(targetSession);
        if (!valid) return;
        const row = await supabaseApi.fetchSchedule(valid.access_token, valid.user.id);
        if (row?.payload) {
          const normalized = normalizeState(row.payload);
          setState(normalized);
          safeStorageSet(LS_DATA_KEY, JSON.stringify(normalized));
        } else {
          await supabaseApi.upsertSchedule(valid.access_token, valid.user.id, stateRef.current);
        }
        setSyncStatus('synced');
        if (!silent) showToast('تمت المزامنة السحابية بنجاح');
      } catch (err) {
        console.error('Supabase pull error:', err);
        setSyncStatus('error');
        if (!silent) showToast('تعذرت المزامنة السحابية — تم الحفظ محليًا', 'err');
      }
    },
    [session, getValidSession, showToast]
  );

  useEffect(() => {
    if (session && IS_CLOUD_ENABLED) {
      syncFromCloud(session, true);
    } else {
      setSyncStatus('local');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const saved = safeStorageSet(LS_DATA_KEY, JSON.stringify(next));
        if (!saved) {
          showToast('تعذر الحفظ المحلي — مساحة التخزين ممتلئة أو محظورة', 'err');
        }
        if (session && IS_CLOUD_ENABLED) {
          setSyncStatus('syncing');
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          saveTimerRef.current = setTimeout(async () => {
            try {
              const valid = await getValidSession(session);
              if (!valid) return;
              await supabaseApi.upsertSchedule(valid.access_token, valid.user.id, next);
              setSyncStatus('synced');
            } catch (err) {
              console.error('Supabase upsert error:', err);
              setSyncStatus('error');
              showToast('تعذرت المزامنة السحابية — بياناتك محفوظة محليًا', 'err');
            }
          }, 400);
        }
        return next;
      });
    },
    [session, getValidSession, showToast]
  );

  const handleAuthSuccess = useCallback(
    (newSession) => {
      persistSession(newSession);
      setSession(newSession);
      syncFromCloud(newSession, true);
    },
    [syncFromCloud]
  );

  const handleSignedOut = useCallback(() => {
    persistSession(null);
    setSession(null);
    setSyncStatus('local');
  }, []);

  return {
    state,
    updateState,
    session,
    syncStatus,
    syncFromCloud,
    handleAuthSuccess,
    handleSignedOut,
  };
}