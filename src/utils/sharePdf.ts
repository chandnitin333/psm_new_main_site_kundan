/**
 * Android app → "Share PDF": turns the page that is open (a report / नमुना / bill) into
 * an A4 PDF and returns it as base64. The app then opens the phone's share sheet
 * (WhatsApp, Gmail, Drive…). Toolbars (.no-print) are left out, like printing.
 *
 * Exposed only inside the app as window.__psmSharePdf; libraries load on demand,
 * so normal website visitors download nothing extra.
 */

const MAX_PAGES = 80; // safety cap for very long lists

type Result = { b64: string; name: string; pages: number } | { error: string };

const skip = (el: Element) =>
  el.classList?.contains('no-print') ||
  el.classList?.contains('psm-report-bar') ||
  el.getAttribute?.('data-html2canvas-ignore') === 'true';

export async function buildPagePdf(): Promise<Result> {
  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
    const root = (document.getElementById('root') || document.body) as HTMLElement;

    // screen-only zoom on report pages would distort the capture → 100% while capturing
    const zoomed = Array.from(document.querySelectorAll<HTMLElement>('[style*="zoom"]'));
    const oldZoom = zoomed.map((el) => el.style.zoom);
    zoomed.forEach((el) => { el.style.zoom = '1'; });
    const oldScroll = window.scrollY;
    window.scrollTo(0, 0);

    try {
      const width = Math.max(root.scrollWidth, root.offsetWidth);
      const height = Math.max(root.scrollHeight, root.offsetHeight);
      const landscape = width > 1000; // wide registers (नमुना ८/९) read better sideways
      const pdf = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const sliceH = Math.floor(width * (ph / pw)); // CSS px of content per PDF page
      const pages = Math.min(MAX_PAGES, Math.max(1, Math.ceil(height / sliceH)));

      for (let i = 0; i < pages; i++) {
        const y = i * sliceH;
        const h = Math.min(sliceH, height - y);
        if (h <= 4) break;
        const canvas = await html2canvas(root, {
          x: 0, y, width, height: h,
          windowWidth: width,
          scrollX: 0, scrollY: 0,
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          ignoreElements: skip,
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, pw, (h / width) * pw);
      }

      const title = (document.title || 'report').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'report';
      const data = pdf.output('datauristring');
      return { b64: data.substring(data.indexOf(',') + 1), name: `${title}.pdf`, pages };
    } finally {
      zoomed.forEach((el, i) => { el.style.zoom = oldZoom[i]; });
      window.scrollTo(0, oldScroll);
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'PDF failed' };
  }
}

/** Called once at start-up inside the app. */
export const registerSharePdf = (): void => {
  (window as unknown as { __psmSharePdf?: () => Promise<Result> }).__psmSharePdf = buildPagePdf;
};
