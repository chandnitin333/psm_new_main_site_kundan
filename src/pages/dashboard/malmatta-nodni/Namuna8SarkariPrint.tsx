import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { nodniService } from '../../../services';
import { getPublicReportData, isPublicReportMode } from '../../../utils/publicReport';
import { useReportShareUrl } from '../../../hooks/useReportShareUrl';
import { sqftToSqm, landBhandvali as kcLandBhandvali, bandkamBhandvali as kcBandkamBhandvali, karFromBhandvali } from '../../../utils/karCalc';

/* सरकारी नमुना ८ (Sarkari Namuna 8) — exact old-app layout.
   Opened in a new tab from the Print modal: /namuna-8-sarkari-1?id=<nodni_id>.
   Uses the same full nodni record (main + land/construction/manora + other tax) as नमुना ८. */

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const f = (v: unknown) => {
  if (v === null || v === undefined || v === '') return '';
  const num = Number(v);
  return isNaN(num) ? String(v) : Math.round(num).toString();
};
// क्षेत्रफळ (चौ.फु./चौ.मी.) व लांबी/रुंदी: दशांश महत्त्वाचे — 2 अंक ठेवा (600 चौ.फु. = 55.74 चौ.मी., 56 नाही)
const fa = (v: unknown) => {
  if (v === null || v === undefined || v === '') return '';
  const num = Number(v);
  return isNaN(num) ? String(v) : num.toFixed(2);
};

const Namuna8SarkariPrint = () => {
  const [n, setN] = useState<Row>({});
  const [land, setLand] = useState<Row[]>([]);
  const [cons, setCons] = useState<Row[]>([]);
  const [manora, setManora] = useState<Row[]>([]);
  const [zoom, setZoom] = useState(1.15); // SCREEN-only default zoom (≈ नमुना ८ width / side space); does not affect print
  const [ndOpen, setNdOpen] = useState(false); // "नवीन डिझाईन" dropdown
  const [loc] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}');
      return {
        district: u.district || u.district_name || u.jilha || '',
        taluka: u.taluka || u.taluka_name || u.tahsil || '',
        gramPanchayat: u.gram_panchayat || u.gramPanchayat || u.gram_panchayat_name || '',
      };
    } catch {
      return { district: '', taluka: '', gramPanchayat: '' };
    }
  });

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.body.classList.remove('dark');
    document.title = 'नमुना ८ सरकारी';
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    // Public (scanned-QR) mode: use the embedded snapshot instead of fetching (no ?id in URL).
    const pub = getPublicReportData<Row>();
    if (pub) {
      setN(pub);
      setLand((pub.khula_bhukhand_kar_aakarani as Row[]) || []);
      setCons((pub.bandkamachi_kar_aakarani as Row[]) || []);
      setManora((pub.manoryache_kar_aakarani as Row[]) || []);
      return;
    }
    if (!id) return;
    (async () => {
      try {
        const res = await nodniService.getById(id);
        if (res.success && res.data) {
          const d = res.data as Row;
          setN(d);
          setLand((d.khula_bhukhand_kar_aakarani as Row[]) || []);
          setCons((d.bandkamachi_kar_aakarani as Row[]) || []);
          setManora((d.manoryache_kar_aakarani as Row[]) || []);
        }
      } catch (e) {
        console.error('Failed to load namuna-8-sarkari data', e);
      }
    })();
  }, []);

  const __id = new URLSearchParams(window.location.search).get('id') || '';
  const qrUrl = useReportShareUrl({ reportType: 'namuna8-sarkari-single', sessionKey: undefined, params: { id: __id }, data: n, enabled: !isPublicReportMode() && !!n.anu_kramank });

  // ---- formulas (same as नमुना ८) ----
  const sqmOf = (it: Row) => sqftToSqm(it.ekun_shetrafal_choras_foot);
  const landBhandvali = (it: Row) => kcLandBhandvali(it.ekun_shetrafal_choras_foot, it.jaminiche_varshik_mulya);
  // भांडवली = चौ.मी. × वार्षिक मूल्य × घसारा × भारांक (utils/karCalc)
  const consBhandvali = (it: Row) =>
    kcBandkamBhandvali(it.ekun_shetrafal_choras_foot, it.imaratiche_varshik_mulya, it.ghasara_dar, it.bharank);
  const manoraKar = (it: Row) =>
    Number(it.ekun_shetrafal_choras_foot || 0) * Number(it.aakarani_dar || 0) * (Number(it.majla) || 1);

  const otherTax = (n.other_tax_calculation as Row[]) || [];
  const taxAmt = (id: number) => {
    const r = otherTax.find((t) => Number(t.tax_id) === id);
    return r && r.tax_rate != null ? Number(r.tax_rate) : 0;
  };
  const vizAmt = taxAmt(1);
  const aarogyaAmt = taxAmt(2);
  const samanyaPaniAmt = taxAmt(4);
  const visheshPaniAmt = taxAmt(5);

  // first section/data row = land (खुला भूखंड); subsequent rows = construction then manora.
  // land (खुला भूखंड) can have multiple records — render them all. Fall back to one blank row.
  const landRows = land.length ? land : [{} as Row];
  const a = landRows.length + cons.length + manora.length; // rowspan for the left identity / right tax cells

  const td = 'border border-black px-1.5 py-1 text-[11px] align-middle text-center';
  const thc = `${td} font-bold bg-gray-100`;

  // Shared 15-column fixed grid (both sections map onto these 15 columns).
  // table-fixed + colgroup keeps every row's columns aligned; print zoom shrinks to A4 landscape.
  const colW = [55, 70, 80, 75, 90, 75, 75, 85, 75, 90, 70, 80, 80, 75, 90];
  const tableW = colW.reduce((x, y) => x + y, 0);

  return (
    <div className="namuna8s-report bg-white text-black p-4" style={{ colorScheme: 'light' }}>
      <style>{`
        html, body { background: #fff !important; }
        .namuna8s-report { min-height: 100vh; background: #fff; }
        @media print {
          @page { size: A4 landscape; margin: 24mm 4mm 8mm 16mm; }
          html, body { background: #fff !important; }
          .no-print { display: none !important; }
          .namuna8s-report { zoom: 0.85; padding: 0 !important; min-height: 0; }
          .n8s-wrap { overflow: visible !important; display: flex; flex-direction: column; align-items: center; }
          .n8s-zoom { zoom: 1 !important; }   /* ignore screen zoom while printing */
          .n8s-report thead, thead { display: table-header-group; }   /* लांब असल्यास header प्रत्येक पानावर repeat */
          /* print-only: enlarge cell text for readability (screen unaffected) */
          .namuna8s-report td { font-size: 15px !important; line-height: 1.2 !important; }
        }`}</style>

      <div className="no-print mb-4 flex items-center gap-3">
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium shadow-sm transition-colors"
        >
          🖨️ Print / Save as PDF
        </button>

        <div className="flex items-center gap-1 rounded-md border border-gray-300 bg-white p-1 shadow-sm">
          <span className="px-2 text-sm font-medium text-gray-500 select-none">Zoom</span>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
            className="flex h-8 w-8 items-center justify-center rounded text-lg font-bold text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            title="Zoom out"
          >
            −
          </button>
          <span className="w-14 text-center text-sm font-semibold text-gray-700 tabular-nums select-none">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)))}
            className="flex h-8 w-8 items-center justify-center rounded text-lg font-bold text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            title="Zoom in"
          >
            +
          </button>
          <button
            onClick={() => setZoom(1)}
            className="ml-1 h-8 rounded px-3 text-xs font-medium text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            title="Reset zoom"
          >
            Reset
          </button>
        </div>

        {/* नवीन डिझाईन (card) — view-namuna8-sarkari-multi सारखेच; एकच record [n] पाठवतो */}
        {!isPublicReportMode() && (
          <div className="relative">
            <button
              onClick={() => setNdOpen((o) => !o)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-medium shadow-sm transition-colors"
            >
              🎨 नवीन डिझाईन (New Design) ▾
            </button>
            {ndOpen && (
              <div className="absolute left-0 z-20 mt-1 w-60 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
                {([['portrait', '📄 नवीन डिझाईन — Vertical'], ['landscape', '🖥️ नवीन डिझाईन — Landscape']] as const).map(([o, label]) => (
                  <button
                    key={o}
                    onClick={() => {
                      try {
                        sessionStorage.setItem('dharkachiYadiCardData', JSON.stringify([n]));
                        sessionStorage.setItem('dharkachiYadiCardMeta', JSON.stringify({ year: new Date().getFullYear(), loc, qrUrl }));
                      } catch { /* ignore quota */ }
                      window.open(`/view-dharkachi-yadi-card?orient=${o}&variant=sarkari`, '_blank');
                      setNdOpen(false);
                    }}
                    className="block w-full px-4 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-indigo-50"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fixed-width "page": centered on wide screens, scrolls on narrow — same as नमुना ८/९ */}
      <div className="n8s-wrap overflow-x-auto">
      <div className="n8s-zoom mx-auto relative" style={{ width: `${tableW}px`, zoom }}>
        {qrUrl && (
          <div style={{ position: 'absolute', top: 0, left: 55 }}>
            <QRCodeSVG value={qrUrl} size={56} level="M" marginSize={0} />
          </div>
        )}
        <table className="table-fixed border-collapse" style={{ width: `${tableW}px` }}>
          <colgroup>{colW.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          {/* thead => report लांब असल्यास top heading + section-1 columns प्रत्येक पानावर repeat */}
          <thead>
            <tr>
              <td colSpan={15} className="text-center pb-1" style={{ border: 'none' }}>
                <p className="font-bold text-lg">नमुना ८</p>
                <div className="text-sm font-bold mt-1">ग्रामपंचायत कार्यालय :- {loc.gramPanchayat}</div>
                <div className="flex justify-between text-sm mt-1">
                  <span>जिल्हा :- {loc.district}</span>
                  <span>तालुका :- {loc.taluka}</span>
                  <span>ग्रामपंचायत :- {loc.gramPanchayat}</span>
                </div>
              </td>
            </tr>
          {/* ===== Section 1 header ===== */}
          <tr>
            <td className={thc} rowSpan={2}>अनु क्रं.</td>
            <td className={thc} rowSpan={2}>रस्त्याचे नाव</td>
            <td className={thc} rowSpan={2}>सिटी सर्वे नं.</td>
            <td className={thc} rowSpan={2}>मालमत्ता क्र</td>
            <td className={thc} rowSpan={2} colSpan={3}>घर मालकाचे नाव</td>
            <td className={thc} rowSpan={2} colSpan={2}>भोगवटदाराचे नाव</td>
            <td className={thc} rowSpan={2}>मालमत्तेचे वर्णन</td>
            <td className={thc} rowSpan={2}>बांधकामाचे वय / वर्ष</td>
            <td className={thc} rowSpan={2}>क्षेत्रफळ ( चौ . फु .)</td>
            <td className={thc} colSpan={3}>रेडीरेकनर दरानुसार प्रति चौरस मीटर रुपये</td>
          </tr>
          <tr>
            <td className={thc}>जमीन</td>
            <td className={thc}>इमारत</td>
            <td className={thc}>बांधकाम</td>
          </tr>
          </thead>
          <tbody>

          {/* land (खुला भूखंड) rows — first row carries the left identity cells (rowspan a) */}
          {landRows.map((it, i) => (
            <tr key={`l1-${i}`}>
              {i === 0 && (
                <>
                  <td className={td} rowSpan={a}>{s(n.anu_kramank)}</td>
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a}>{s(n.survey_number)}</td>
                  <td className={td} rowSpan={a}>{s(n.malmatta_number)}</td>
                  <td className={td} rowSpan={a} colSpan={3}>{s(n.ghar_malkache_nav)}</td>
                  <td className={td} rowSpan={a} colSpan={2}>{s(n.bhogavat_darache_nav)}</td>
                </>
              )}
              <td className={td}>{s(it.malmatteche_varnan_name)}</td>
              <td className={td} />
              <td className={td}>{fa(it.ekun_shetrafal_choras_foot)}<br />{fa(sqmOf(it))}</td>
              <td className={td}>{f(it.jaminiche_varshik_mulya)}</td>
              <td className={td} />
              <td className={td} />
            </tr>
          ))}
          {/* construction rows */}
          {cons.map((it, i) => (
            <tr key={`c1-${i}`}>
              <td className={td}>{s(it.malmatteche_varnan_name)}</td>
              <td className={td}>{s(it.vayoman)}</td>
              <td className={td}>{fa(it.ekun_shetrafal_choras_foot)}<br />{fa(sqmOf(it))}</td>
              <td className={td} />
              <td className={td}>{f(it.imaratiche_varshik_mulya)}</td>
              <td className={td}>{s(it.bandkam_majla_name)}</td>
            </tr>
          ))}
          {/* manora rows */}
          {manora.map((it, i) => (
            <tr key={`m1-${i}`}>
              <td className={td}>{s(it.malmatteche_varnan_name)}</td>
              <td className={td} />
              <td className={td}>{fa(it.ekun_shetrafal_choras_foot)}<br />{fa(sqmOf(it))}</td>
              <td className={td} />
              <td className={td} />
              <td className={td}>{s(it.manoryache_bhag_name)}</td>
            </tr>
          ))}
          </tbody>
        </table>

        {/* Section 2 — वेगळी table => हिचे header (कराची रक्कम इ.) पुढच्या पानावर तेच repeat होते */}
        <table className="table-fixed border-collapse" style={{ width: `${tableW}px` }}>
          <colgroup>{colW.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          <thead>
          {/* ===== Section 2 header ===== */}
          <tr>
            <td className={thc} rowSpan={2}>घसारा</td>
            <td className={thc} rowSpan={2}>भारांक</td>
            <td className={thc} rowSpan={2}>भांडवली मूल्य</td>
            <td className={thc}>कराचा दार</td>
            <td className={thc} colSpan={5}>कराची रक्कम</td>
            <td className={thc} colSpan={5}>अपिलाचे निकाल आणि त्यानंतर केलेले फेरफार ( रुपये )</td>
            <td className={thc} rowSpan={2}>नंतर वळ किंवा घाट बदलचा शेरा</td>
          </tr>
          <tr>
            <td className={thc}>रुपये</td>
            <td className={thc}>गृह व भूमीकर</td>
            <td className={thc}>वीज कर</td>
            <td className={thc}>आरक्षण</td>
            <td className={thc}>पाणीपट्टी कर</td>
            <td className={thc}>एकूण</td>
            <td className={thc}>गृह व भूमीकर</td>
            <td className={thc}>वीज कर</td>
            <td className={thc}>आरक्षण</td>
            <td className={thc}>पाणीपट्टी कर</td>
            <td className={thc}>एकूण</td>
          </tr>
          </thead>
          <tbody>

          {/* land tax rows — first row carries the right tax cells (rowspan a) */}
          {landRows.map((it, i) => (
            <tr key={`l2-${i}`}>
              <td className={td} />
              <td className={td} />
              <td className={td}>{f(landBhandvali(it))}</td>
              <td className={td}>{s(it.aakarani_dar)}</td>
              <td className={td}>{f(karFromBhandvali(landBhandvali(it), it.aakarani_dar))}</td>
              {i === 0 && (
                <>
                  <td className={td} rowSpan={a}>{f(vizAmt)}</td>
                  <td className={td} rowSpan={a}>{f(aarogyaAmt)}</td>
                  <td className={td} rowSpan={a}>{f(samanyaPaniAmt)}<br /><br />{f(visheshPaniAmt)}</td>
                  <td className={td} rowSpan={a}>{f(n.ekun_kar_bharne)}</td>
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a} />
                  <td className={td} rowSpan={a} />
                </>
              )}
            </tr>
          ))}
          {/* construction tax rows */}
          {cons.map((it, i) => (
            <tr key={`c2-${i}`}>
              <td className={td}>{s(it.ghasara_dar)}</td>
              <td className={td}>{s(it.bharank)}</td>
              <td className={td}>{f(consBhandvali(it))}</td>
              <td className={td}>{s(it.aakarani_dar)}</td>
              <td className={td}>{f(karFromBhandvali(consBhandvali(it), it.aakarani_dar))}</td>
            </tr>
          ))}
          {/* manora tax rows */}
          {manora.map((it, i) => (
            <tr key={`m2-${i}`}>
              <td className={td} />
              <td className={td} />
              <td className={td} />
              <td className={td}>{s(it.aakarani_dar)}</td>
              <td className={td}>{f(manoraKar(it))}</td>
            </tr>
          ))}
          </tbody>
        </table>
        <div className="text-right text-sm mt-1">पान नंबर : {s(n.anu_kramank)}</div>
      </div>
      </div>
    </div>
  );
};

export default Namuna8SarkariPrint;
