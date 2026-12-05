import { useState, useEffect, useRef, useCallback } from 'react';
import { LS_DATA_KEY } from '../constants/brand';
import { IS_CLOUD_ENABLED, loadSavedSession, persistSession, supabaseApi } from '../services/supabase';
import {
  areSchedulesEqual,
  getLocalUpdatedAt,
  hasScheduleData,
  loadLocalData,
  mergeSchedules,
  normalizeState,
  safeStorageSet,
  setLocalUpdatedAt,
} from '../utils/storage';

export function useScheduleSync(showToast) {
  const [session, setSession] = useState(() => (IS_CLOUD_ENABLED ? loadSavedSession() : null));
  const [syncStatus, setSyncStatus] = useState(() =>
    IS_CLOUD_ENABLED && loadSavedSession() ? 'syncing' : 'local'
  );
  const [state, setState] = useState(() => loadLocalData());
  const [syncConflict, setSyncConflict] = useState(null);
  const [isResolvingConflict, setIsResolvingConflict] = useState(false);

  const saveTimerRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const syncConflictRef = useRef(syncConflict);
  syncConflictRef.current = syncConflict;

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
        setSyncConflict(null);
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
        const localState = normalizeState(stateRef.current);

        if (row?.payload) {
          const cloudState = normalizeState(row.payload);

          if (areSchedulesEqual(localState, cloudState)) {
            setSyncConflict(null);
            if (row.updated_at) setLocalUpdatedAt(row.updated_at);
            setSyncStatus('synced');
            if (!silent) showToast('بياناتك متطابقة ومزامنة بالفعل');
            return;
          }

          if (!hasScheduleData(localState)) {
            setState(cloudState);
            safeStorageSet(LS_DATA_KEY, JSON.stringify(cloudState));
            setLocalUpdatedAt(row.updated_at || new Date().toISOString());
            setSyncConflict(null);
            setSyncStatus('synced');
            if (!silent) showToast('تم تحميل بيانات السحابة بنجاح');
            return;
          }

          // Both local and cloud data exist and differ: never overwrite silently
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          setSyncConflict({
            localState,
            cloudState,
            localUpdatedAt: getLocalUpdatedAt(),
            cloudUpdatedAt: row.updated_at || null,
            session: valid,
          });
          setSyncStatus('conflict');
          return;
        }

        // Cloud has no schedule yet — upload current local data
        await supabaseApi.upsertSchedule(valid.access_token, valid.user.id, localState);
        setLocalUpdatedAt(new Date().toISOString());
        setSyncConflict(null);
        setSyncStatus('synced');
        if (!silent) showToast('تم رفع بياناتك إلى السحابة بنجاح');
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
      setSyncConflict(null);
      setSyncStatus('local');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const saved = safeStorageSet(LS_DATA_KEY, JSON.stringify(next));
        setLocalUpdatedAt(new Date().toISOString());
        if (!saved) {
          showToast('تعذر الحفظ المحلي — مساحة التخزين ممتلئة أو محظورة', 'err');
        }
        if (session && IS_CLOUD_ENABLED && !syncConflictRef.current) {
          setSyncStatus('syncing');
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
          saveTimerRef.current = setTimeout(async () => {
            if (syncConflictRef.current) return;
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

  const resolveConflictUseCloud = useCallback(() => {
    if (!syncConflict) return;
    const { cloudState, cloudUpdatedAt } = syncConflict;
    setState(cloudState);
    safeStorageSet(LS_DATA_KEY, JSON.stringify(cloudState));
    setLocalUpdatedAt(cloudUpdatedAt || new Date().toISOString());
    setSyncConflict(null);
    setSyncStatus('synced');
    showToast('تم استخدام بيانات السحابة بنجاح');
  }, [syncConflict, showToast]);

  const resolveConflictUploadLocal = useCallback(async () => {
    if (!syncConflict || isResolvingConflict) return;
    setIsResolvingConflict(true);
    setSyncStatus('syncing');
    try {
      const valid = await getValidSession(syncConflict.session || session);
      if (!valid) {
        setIsResolvingConflict(false);
        return;
      }
      const localToUpload = normalizeState(stateRef.current);
      await supabaseApi.upsertSchedule(valid.access_token, valid.user.id, localToUpload);
      setLocalUpdatedAt(new Date().toISOString());
      setSyncConflict(null);
      setSyncStatus('synced');
      showToast('تم رفع بياناتك الحالية إلى السحابة');
    } catch (err) {
      console.error('Supabase conflict upload error:', err);
      setSyncStatus('error');
      showToast('تعذر رفع البيانات — تم الإبقاء على بياناتك محليًا', 'err');
    } finally {
      setIsResolvingConflict(false);
    }
  }, [syncConflict, isResolvingConflict, getValidSession, session, showToast]);

  const resolveConflictMerge = useCallback(async () => {
    if (!syncConflict || isResolvingConflict) return;
    setIsResolvingConflict(true);
    setSyncStatus('syncing');
    try {
      const valid = await getValidSession(syncConflict.session || session);
      if (!valid) {
        setIsResolvingConflict(false);
        return;
      }
      const merged = mergeSchedules(
        stateRef.current,
        syncConflict.cloudState,
        syncConflict.localUpdatedAt,
        syncConflict.cloudUpdatedAt
      );
      await supabaseApi.upsertSchedule(valid.access_token, valid.user.id, merged);
      setState(merged);
      safeStorageSet(LS_DATA_KEY, JSON.stringify(merged));
      setLocalUpdatedAt(new Date().toISOString());
      setSyncConflict(null);
      setSyncStatus('synced');
      showToast('تم دمج البيانات المحلية والسحابية بنجاح');
    } catch (err) {
      console.error('Supabase conflict merge error:', err);
      setSyncStatus('error');
      showToast('تعذر دمج البيانات مع السحابة — بياناتك المحلية محفوظة', 'err');
    } finally {
      setIsResolvingConflict(false);
    }
  }, [syncConflict, isResolvingConflict, getValidSession, session, showToast]);

  const dismissSyncConflict = useCallback(() => {
    setSyncConflict(null);
    setSyncStatus('conflict');
    showToast('تم الإبقاء على بياناتك المحلية بدون استبدال');
  }, [showToast]);

  const handleAuthSuccess = useCallback((newSession) => {
    persistSession(newSession);
    setSession(newSession);
  }, []);

  const handleSignedOut = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    persistSession(null);
    setSession(null);
    setSyncConflict(null);
    setSyncStatus('local');
  }, []);

  return {
    state,
    updateState,
    session,
    syncStatus,
    syncConflict,
    isResolvingConflict,
    syncFromCloud,
    resolveConflictUseCloud,
    resolveConflictUploadLocal,
    resolveConflictMerge,
    dismissSyncConflict,
    handleAuthSuccess,
    handleSignedOut,
  };
}
