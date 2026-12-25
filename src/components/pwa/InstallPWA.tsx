import { useEffect, useState } from 'react';
import { isInApp } from '../../utils/inApp';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Download, X, RefreshCw, Share, Plus, MoreVertical } from 'lucide-react';

/** Chrome/Android install prompt event (not in standard TS lib) */
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

declare global {
  interface Window {
    __pwaInstallPrompt: BeforeInstallPromptEvent | null;
  }
}

const isIos = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !/crios|fxios/i.test(window.navigator.userAgent);

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  // iOS Safari
  (window.navigator as unknown as { standalone?: boolean }).standalone === true;

// Persisted flag: once the app is installed on this device/browser we remember it,
// so the install button never reappears when the site is later opened in a browser tab
// (display-mode is NOT standalone there, so isStandalone() alone can't detect it).
const INSTALLED_KEY = 'psm_pwa_installed';
const wasInstalled = () => {
  try { return localStorage.getItem(INSTALLED_KEY) === '1'; } catch { return false; }
};
const markInstalled = () => {
  try { localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* ignore */ }
};

// Reports/print pages open in a NEW tab via window.open() — those have window.opener set.
// We never want the install UI on those popup/report tabs.
const isReportPopup = () => {
  try {
    if (typeof window === 'undefined') return false;
    // popup/report tabs opened via window.open, OR the public scanned-QR report route
    // …or the website is already running inside the Android app
    return !!window.opener || window.location.pathname.startsWith('/r/') || isInApp();
  } catch {
    return false;
  }
};

const InstallPWA = () => {
  // initialise from the prompt captured early in index.html (may already be set)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    typeof window !== 'undefined' ? window.__pwaInstallPrompt : null
  );
  const [installed, setInstalled] = useState<boolean>(isStandalone() || wasInstalled());
  const [showHelp, setShowHelp] = useState(false);

  // Service worker update handling
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    // After a new build is deployed, installed/open apps must notice it. The browser
    // only checks the SW on load, so poll for a new version so the "update available"
    // toast appears even while the app stays open.
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registration.update().catch(() => { /* ignore */ });
      setInterval(() => { registration.update().catch(() => { /* ignore */ }); }, 30 * 60 * 1000);
    },
  });

  useEffect(() => {
    // the early index.html listener fires this once a prompt is available
    const onInstallable = () => setDeferredPrompt(window.__pwaInstallPrompt);
    // also handle the case where the event fires after mount
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      window.__pwaInstallPrompt = e as BeforeInstallPromptEvent;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      markInstalled();
      setInstalled(true);
      window.__pwaInstallPrompt = null;
      setDeferredPrompt(null);
      setShowHelp(false);
    };
    const mql = window.matchMedia('(display-mode: standalone)');
    const onDisplayChange = () => setInstalled(isStandalone() || wasInstalled());

    // Chrome/Android: reliably detect an already-installed PWA even when viewed in a browser tab.
    const nav = window.navigator as unknown as { getInstalledRelatedApps?: () => Promise<unknown[]> };
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav.getInstalledRelatedApps()
        .then((apps) => { if (apps && apps.length > 0) { markInstalled(); setInstalled(true); } })
        .catch(() => { /* ignore */ });
    }

    window.addEventListener('pwa-installable', onInstallable);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    mql.addEventListener?.('change', onDisplayChange);

    return () => {
      window.removeEventListener('pwa-installable', onInstallable);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      mql.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  const handleClick = async () => {
    const prompt = deferredPrompt ?? window.__pwaInstallPrompt;
    // Native install available (Android / desktop Chromium) → install directly
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      window.__pwaInstallPrompt = null;
      setDeferredPrompt(null);
      return;
    }
    // Fallback (iOS / browsers without the prompt) → manual instructions
    setShowHelp((v) => !v);
  };

  // Never show install / update UI on report or print popup tabs
  if (isReportPopup()) return null;

  return (
    <>
      {/* Update-available toast */}
      {needRefresh && (
        <div className="fixed inset-x-0 top-3 z-[1000] mx-auto flex w-[92%] max-w-md items-center gap-3 rounded-xl border border-primary-200 bg-white px-4 py-3 shadow-lg dark:border-primary-800 dark:bg-gray-800 print:hidden">
          <RefreshCw className="h-5 w-5 shrink-0 text-primary-600" />
          <span className="flex-1 text-sm text-gray-700 dark:text-gray-200">
            नवीन आवृत्ती उपलब्ध आहे / New version available
          </span>
          <button
            onClick={() => updateServiceWorker(true)}
            className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
          >
            अपडेट करा
          </button>
          <button onClick={() => setNeedRefresh(false)} aria-label="बंद करा" className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Floating "Download the App" button — only when NOT installed */}
      {!installed && (
        <div className="gv-float fixed bottom-5 right-5 z-[999] flex flex-col items-end gap-2 print:hidden">
          {/* Help popover (iOS / no native prompt) */}
          {showHelp && (
            <div className="w-72 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-bold text-gray-900 dark:text-white">अ‍ॅप कसे इन्स्टॉल करावे</p>
                <button onClick={() => setShowHelp(false)} aria-label="बंद करा" className="text-gray-400 hover:text-gray-600">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {isIos() ? (
                <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                  <p className="flex items-center gap-1.5">
                    1. खालील <Share className="inline h-4 w-4 text-primary-600" /> (Share) बटण दाबा
                  </p>
                  <p className="flex items-center gap-1.5">
                    2. <Plus className="inline h-4 w-4 text-primary-600" /> &quot;Add to Home Screen&quot; निवडा
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                  <p className="flex items-center gap-1.5">
                    1. ब्राउझर मेनू <MoreVertical className="inline h-4 w-4 text-primary-600" /> उघडा
                  </p>
                  <p>2. &quot;Install app&quot; / &quot;Add to Home screen&quot; निवडा</p>
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleClick}
            className="group flex items-center gap-2 rounded-full bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/30 transition-all hover:bg-primary-700 hover:shadow-xl"
            title="Download the App / अ‍ॅप डाउनलोड करा"
          >
            <Download className="h-5 w-5" />
            <span className="hidden sm:inline">Download App</span>
          </button>
        </div>
      )}
    </>
  );
};

export default InstallPWA;
