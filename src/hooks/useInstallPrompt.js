import { useState, useEffect, useCallback } from 'react';
import { safeStorageGet, safeStorageSet } from '../utils/storage';

const LS_A2HS_DISMISSED_KEY = 'ay-a2hs-dismissed-v1';

function detectStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

function detectIOS() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() => detectStandalone());
  const [isIOS] = useState(() => detectIOS());
  const [dismissed, setDismissed] = useState(() => safeStorageGet(LS_A2HS_DISMISSED_KEY) === '1');

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice?.outcome === 'accepted') {
        setIsStandalone(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const dismissHint = useCallback(() => {
    setDismissed(true);
    safeStorageSet(LS_A2HS_DISMISSED_KEY, '1');
  }, []);

  return {
    canInstallNatively: Boolean(deferredPrompt),
    isStandalone,
    isIOS,
    dismissed,
    triggerInstall,
    dismissHint,
  };
}
