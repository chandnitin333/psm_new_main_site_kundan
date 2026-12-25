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
