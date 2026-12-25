/**
 * True when the website runs inside the PSM Android app (Flutter WebView).
 * The app appends "PSMApp/<version>" to the user agent. Normal browsers → false,
 * so nothing changes on the website.
 */
export const isInApp = (): boolean => {
  try {
    return typeof navigator !== 'undefined' && /PSMApp\//.test(navigator.userAgent || '');
  } catch {
    return false;
  }
};

/** Adds class "psm-app" on <html> inside the app → mobile-app styling (index.css). */
export const markInApp = (): void => {
  try {
    if (isInApp()) {
      document.documentElement.classList.add('psm-app');
      // app's "Share PDF" button (PDF libraries load only when it is used)
      import('./sharePdf').then((m) => m.registerSharePdf()).catch(() => { /* ignore */ });
    }
  } catch {
    /* ignore */
  }
};
