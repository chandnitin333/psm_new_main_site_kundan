import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { nodniService } from '../../../services';
import { getPublicReportData, isPublicReportMode } from '../../../utils/publicReport';
import { useReportShareUrl } from '../../../hooks/useReportShareUrl';

/* Namuna 9 (नमुना ९) — tax DEMAND register (मागणी नोंदवही), exact old layout.
   Opened from the Print modal: /namuna-9-1?id=<nodni_id>.
   चालू मागणी = current assessed kar (gruhkar + other taxes). वसुली side + मागील + 5% are blank
   (filled by hand / not stored), matching the old printed register. */

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const f = (v: unknown) => {
  if (v === null || v === undefined || v === '') return '';
  const num = Number(v);
  return isNaN(num) ? String(v) : Math.round(num).toString();
};

const Namuna9Print = () => {
  const [n, setN] = useState<Row>({});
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
  const cy = new Date().getFullYear();

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.body.classList.remove('dark');
    document.title = 'नमुना ९';
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    // Public (scanned-QR) mode: use the embedded snapshot instead of fetching (no ?id in URL).
    const pub = getPublicReportData<Row>();
    if (pub) { setN(pub); return; }
    if (!id) return;
    (async () => {
      try {
        const res = await nodniService.getById(id);
        if (res.success && res.data) setN(res.data as Row);
      } catch (e) {
        console.error('Failed to load namuna-9 data', e);
      }
    })();
  }, []);

  const __id = new URLSearchParams(window.location.search).get('id') || '';
  const qrUrl = useReportShareUrl({ reportType: 'namuna9-single', sessionKey: undefined, params: { id: __id }, data: n, enabled: !isPublicReportMode() && !!n.anu_kramank });

  // All मागणी details come from nodni_sillak_joda (सिल्लक जोडा):
  //  चालू = base amount, 5% दंड = addition, 5% सूट = discount, एकूण = total (post 5%)
  const sj = (n.sillak_joda as Row) || {};
  const sjn = (k: string) => Number(sj[k] || 0);
  const hasSillak = !!n.sillak_joda;

  // सिल्लक जोडा नसल्यास (या वर्षाची मागणी अजून तयार नाही) चालू कॉलम रिकामा येत होता.
  // तेव्हा चालू = नोंदणीतील आकारलेला कर: गृहकर व भूमीकर + इतर कर (tax_id: 1 वीज, 2 आरोग्य,
  // 3 सफाई, 4 सामान्य पाणी, 5 विशेष पाणी, 6 इतर).
  const otherTax = (n.other_tax_calculation as Row[]) || [];
  const assessedTax = (taxId: number) => {
    const t = otherTax.find((x) => Number(x.tax_id) === taxId);
    return t && t.tax_rate != null ? Number(t.tax_rate) || 0 : 0;
  };
  const chaluOf = (sjKey: string, assessed: () => number) => (hasSillak ? sjn(sjKey) : assessed());

  const gruhkar = chaluOf('gruhkar_v_bhumikar', () => Number(n.gruhkar_v_bhumikar || n.kar_gruhkar_v_bhumikar || 0));
  const viz = chaluOf('viz_divabatti_kar', () => assessedTax(1));
  const aarogya = chaluOf('aarogya_rakshan_kar', () => assessedTax(2));
  const safai = chaluOf('safae_kar', () => assessedTax(3));
  const samanya = chaluOf('samanya_pani_kar', () => assessedTax(4));
  const vishesh = chaluOf('vishesh_pani_kar', () => assessedTax(5));
  const etar = chaluOf('etar_fees', () => assessedTax(6));
  const notice = sjn('notice_fees');

  // previous-year sillak (मागील side). दंड applies on मागील, so its % comes from here.
  const sjPrev = (n.sillak_joda_prev as Row) || {};
  const mp = (k: string): number | '' => Number(sjPrev[k] || 0) || '';
  const pcPrev = (col: string): number | '' => Number(sjPrev[col] || 0) || '';

  // The 5% columns hold PERCENTAGES (header is "5% दंड" / "5% सूट"). Show the percent value
  // (blank when 0). दंड = previous-year addition (on मागील); सूट = current-year discount (on चालू).
  const pc = (col: string): number | '' => sjn(col) || '';
  const D = {
    gruhkar: [pcPrev('5_percent_addition_gvb'), pc('5_percent_discount_gvb')],
    viz: [pcPrev('5_percent_addition_vdk'), pc('5_percent_discount_vdk')],
    aarogya: [pcPrev('5_percent_addition_ark'), pc('5_percent_discount_ark')],
    safai: [pcPrev('5_percent_addition_sk'), pc('5_percent_discount_sk')],
    samanya: [pcPrev('5_percent_addition_spk'), pc('5_percent_discount_spk')],
    vishesh: [pcPrev('5_percent_addition_vpk'), pc('5_percent_discount_vpk')],
    etar: ['', ''],
    notice: ['', ''],
  };

  // मागील (previous year) per head — from last year's sillak_joda base (blank if none)
  const M = {
    gruhkar: mp('gruhkar_v_bhumikar'),
    viz: mp('viz_divabatti_kar'),
    aarogya: mp('aarogya_rakshan_kar'),
    safai: mp('safae_kar'),
    samanya: mp('samanya_pani_kar'),
    vishesh: mp('vishesh_pani_kar'),
    etar: mp('etar_fees'),
    notice: mp('notice_fees'),
  };

  const mn = (v: number | '') => (v === '' ? 0 : v);
  const numOr0 = (v: number | string) => (v === '' || v == null ? 0 : Number(v) || 0);

  // एकूण per head (row-wise) = (मागील + दंड on मागील) + (चालू − सूट on चालू)
  const ekun = (magil: number | string, chalu: number, dand: number | string, sut: number | string) => {
    const m = numOr0(magil);
    const d = numOr0(dand);
    const su = numOr0(sut);
    return m + (m * d) / 100 + (chalu - (chalu * su) / 100);
  };
  const ekGruhkar = ekun(M.gruhkar, gruhkar, D.gruhkar[0], D.gruhkar[1]);
  const ekViz = ekun(M.viz, viz, D.viz[0], D.viz[1]);
  const ekAarogya = ekun(M.aarogya, aarogya, D.aarogya[0], D.aarogya[1]);
  const ekSafai = ekun(M.safai, safai, D.safai[0], D.safai[1]);
  const ekSamanya = ekun(M.samanya, samanya, D.samanya[0], D.samanya[1]);
  const ekVishesh = ekun(M.vishesh, vishesh, D.vishesh[0], D.vishesh[1]);
  const ekEtar = ekun(M.etar, etar, D.etar[0], D.etar[1]);
  const ekNotice = ekun(M.notice, notice, D.notice[0], D.notice[1]);

  const subtotal4 = gruhkar + viz + aarogya + safai;
  const totalAll = subtotal4 + samanya + vishesh + etar + notice;

  // मागील (previous year) totals for the एकूण / एकूण मागणी rows
  const mSubtotal4 = mn(M.gruhkar) + mn(M.viz) + mn(M.aarogya) + mn(M.safai);
  const mTotalAll = mSubtotal4 + mn(M.samanya) + mn(M.vishesh) + mn(M.etar) + mn(M.notice);

  // एकूण column totals = sum of the ROUNDED row values (so the printed column adds up exactly)
  const r = (v: number) => Math.round(v);
  const ekSubtotal4 = r(ekGruhkar) + r(ekViz) + r(ekAarogya) + r(ekSafai);
  const ekTotalAll = ekSubtotal4 + r(ekSamanya) + r(ekVishesh) + r(ekEtar) + r(ekNotice);

  const td = 'border border-black px-1 py-0.5 text-[11px] align-middle text-center';
  const tdL = td; // all cells center-aligned
  const th = 'border border-black px-1 py-0.5 text-[10px] align-middle text-center font-bold bg-gray-100';

  // 20-column fixed grid
  const colW = [35, 110, 65, 60, 60, 55, 95, 50, 55, 45, 45, 55, 50, 95, 50, 50, 45, 45, 55, 55];
  const tableW = colW.reduce((a, b) => a + b, 0);

  // vasuli side: 6 blank cells (मागील, चालू, 5%दंड, 5%सूट, एकूण, बाकी)
  const vasuliBlanks = (key: string) => Array.from({ length: 6 }).map((_, k) => <td key={`${key}-${k}`} className={td} />);

  return (
    <div className="namuna9-report bg-white text-black p-4" style={{ colorScheme: 'light' }}>
      <style>{`
        html, body { background: #fff !important; }
        .namuna9-report { min-height: 100vh; background: #fff; }
        @media print {
          /* top right bottom left — more space at top & left, less at right */
          @page { size: A4 landscape; margin: 24mm 4mm 8mm 16mm; }
          html, body { background: #fff !important; }
          .no-print { display: none !important; }
          .namuna9-report { zoom: 0.85; padding: 0 !important; min-height: 0; }
          .n9-wrap { overflow: visible !important; display: flex; flex-direction: column; align-items: center; }
          .n9-zoom { zoom: 1 !important; }   /* ignore screen zoom while printing */
          /* print-only: enlarge cell text for readability (screen unaffected) */
          .namuna9-report td { font-size: 15px !important; line-height: 1.2 !important; }
          .namuna9-report th { font-size: 13px !important; line-height: 1.2 !important; }
          .n9-zoom { page-break-inside: avoid; break-inside: avoid; }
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

        {/* नवीन डिझाईन (card) — view-namuna9-multi सारखेच; एकच record [n] पाठवतो */}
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
                        sessionStorage.setItem('dharkachiYadiCardMeta', JSON.stringify({ year: cy, loc, qrUrl }));
                      } catch { /* ignore quota */ }
                      window.open(`/view-namuna9-card?orient=${o}`, '_blank');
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

      <div className="n9-wrap overflow-x-auto">
      <div className="n9-zoom mx-auto relative" style={{ width: `${tableW}px`, zoom }}>
        {qrUrl && (
          <div style={{ position: 'absolute', top: 16, right: 55 }}>
            <QRCodeSVG value={qrUrl} size={52} level="M" marginSize={0} />
          </div>
        )}
        <div className="text-center">
          <p className="font-bold text-lg">नमुना ९</p>
          <p className="text-sm">सन {cy} - {cy + 1} या वर्षाची आकारणी केलेल्या कराची मागणी नोंदवही</p>
        </div>
        <div className="text-sm mt-1">वार्ड नं :- {s(n.ward_kramnak)}</div>
        <div className="flex justify-between text-sm mt-1 mb-0.5">
          <span>जिल्हा :- {loc.district}</span>
          <span>तालुका :- {loc.taluka}</span>
          <span>ग्रामपंचायत :- {loc.gramPanchayat}</span>
        </div>

        <table className="table-fixed border-collapse" style={{ width: `${tableW}px` }}>
          <colgroup>{colW.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          <thead>
            <tr>
              <th className={th} rowSpan={2}>अ.क्र.</th>
              <th className={th} rowSpan={2}>खातेधारकाचे नाव</th>
              <th className={th} rowSpan={2}>मालमत्ता क्र.</th>
              <th className={th} rowSpan={2}>खासरा क्र.</th>
              <th className={th} rowSpan={2}>सर्वे क्र.</th>
              <th className={th} rowSpan={2}>प्लॉट क्र.</th>
              <th className={th} rowSpan={2}>करांचे नाव</th>
              <th className={th} colSpan={2}>मागणी</th>
              <th className={th} rowSpan={2}>5% दंड</th>
              <th className={th} rowSpan={2}>5% सूट</th>
              <th className={th} rowSpan={2}>एकूण</th>
              <th className={th} rowSpan={2}>पावती क्र.</th>
              <th className={th} rowSpan={2}>करांचे नाव</th>
              <th className={th} colSpan={2}>वसुली</th>
              <th className={th} rowSpan={2}>5% दंड</th>
              <th className={th} rowSpan={2}>5% सूट</th>
              <th className={th} rowSpan={2}>एकूण</th>
              <th className={th} rowSpan={2}>बाकी</th>
            </tr>
            <tr>
              <th className={th}>मागील</th>
              <th className={th}>चालू</th>
              <th className={th}>मागील</th>
              <th className={th}>चालू</th>
            </tr>
          </thead>
          <tbody>
            {/* Row 1 — गृहकर व भूमीकर (with left property cells) */}
            <tr>
              <td className={td} rowSpan={10}>{s(n.anu_kramank)}</td>
              <td className={tdL} rowSpan={4}>{s(n.ghar_malkache_nav)}</td>
              <td className={td}>{s(n.malmatta_number)}</td>
              <td className={td}>{s(n.khasara_number)}</td>
              <td className={td}>{s(n.survey_number)}</td>
              <td className={td}>{s(n.plot_number)}</td>
              <td className={tdL}>गृहकर व भूमीकर</td>
              <td className={td}>{f(M.gruhkar)}</td><td className={td}>{f(gruhkar)}</td><td className={td}>{f(D.gruhkar[0])}</td><td className={td}>{f(D.gruhkar[1])}</td><td className={td}>{f(ekGruhkar)}</td>
              <td className={td} rowSpan={5} />
              <td className={tdL}>गृहकर व भूमीकर</td>
              {vasuliBlanks('r1')}
            </tr>
            {/* Row 2 — दिवाबत्ती/वीज कर (address spans rows 2-6) */}
            <tr>
              <td className={tdL} rowSpan={3} colSpan={4}>{s(n.patta_nagar_layout_society)}</td>
              <td className={tdL}>दिवाबत्ती/वीज कर</td>
              <td className={td}>{f(M.viz)}</td><td className={td}>{f(viz)}</td><td className={td}>{f(D.viz[0])}</td><td className={td}>{f(D.viz[1])}</td><td className={td}>{f(ekViz)}</td>
              <td className={tdL}>दिवाबत्ती/वीज कर</td>
              {vasuliBlanks('r2')}
            </tr>
            {/* Row 3 — आरोग्य रक्षण कर */}
            <tr>
              <td className={tdL}>आरोग्य रक्षण कर</td>
              <td className={td}>{f(M.aarogya)}</td><td className={td}>{f(aarogya)}</td><td className={td}>{f(D.aarogya[0])}</td><td className={td}>{f(D.aarogya[1])}</td><td className={td}>{f(ekAarogya)}</td>
              <td className={tdL}>आरोग्य रक्षण कर</td>
              {vasuliBlanks('r3')}
            </tr>
            {/* Row 4 — सफाई कर */}
            <tr>
              <td className={tdL}>सफाई कर</td>
              <td className={td}>{f(M.safai)}</td><td className={td}>{f(safai)}</td><td className={td}>{f(D.safai[0])}</td><td className={td}>{f(D.safai[1])}</td><td className={td}>{f(ekSafai)}</td>
              <td className={tdL}>सफाई कर</td>
              {vasuliBlanks('r4')}
            </tr>
            {/* Row 5 — subtotal एकूण (भोगवटदार + मिलकत labels appear here) */}
            <tr className="font-bold">
              <td className={tdL}>भोगवटदाराचे नाव</td>
              <td className={tdL} colSpan={4}>मिळकत प्रकार</td>
              <td className={tdL}>एकूण</td>
              <td className={td}>{f(mSubtotal4)}</td><td className={td}>{f(subtotal4)}</td><td className={td} /><td className={td} /><td className={td}>{f(ekSubtotal4)}</td>
              <td className={tdL}>एकूण</td>
              {vasuliBlanks('r7')}
            </tr>
            {/* Row 8 — सामान्य पाणी कर (भोगवटदार name + मिलकत value span rows 8-12) */}
            <tr>
              <td className={tdL} rowSpan={5}>{s(n.bhogavat_darache_nav)}</td>
              <td className={tdL} rowSpan={5} colSpan={4}>{s(n.milkat_prakar)}</td>
              <td className={tdL}>सामान्य पाणी कर</td>
              <td className={td}>{f(M.samanya)}</td><td className={td}>{f(samanya)}</td><td className={td}>{f(D.samanya[0])}</td><td className={td}>{f(D.samanya[1])}</td><td className={td}>{f(ekSamanya)}</td>
              <td className={td} rowSpan={5} />
              <td className={tdL}>सामान्य पाणी कर</td>
              {vasuliBlanks('r8')}
            </tr>
            {/* Row 9 — विशेष पाणी कर */}
            <tr>
              <td className={tdL}>विशेष पाणी कर</td>
              <td className={td}>{f(M.vishesh)}</td><td className={td}>{f(vishesh)}</td><td className={td}>{f(D.vishesh[0])}</td><td className={td}>{f(D.vishesh[1])}</td><td className={td}>{f(ekVishesh)}</td>
              <td className={tdL}>विशेष पाणी कर</td>
              {vasuliBlanks('r9')}
            </tr>
            {/* Row 10 — इत्तर फी */}
            <tr>
              <td className={tdL}>इत्तर फी</td>
              <td className={td}>{f(M.etar)}</td><td className={td}>{f(etar)}</td><td className={td}>{f(D.etar[0])}</td><td className={td}>{f(D.etar[1])}</td><td className={td}>{f(ekEtar)}</td>
              <td className={tdL}>इत्तर फी</td>
              {vasuliBlanks('r10')}
            </tr>
            {/* Row 11 — नोटीस फी */}
            <tr>
              <td className={tdL}>नोटीस फी</td>
              <td className={td}>{f(M.notice)}</td><td className={td}>{f(notice)}</td><td className={td}>{f(D.notice[0])}</td><td className={td}>{f(D.notice[1])}</td><td className={td}>{f(ekNotice)}</td>
              <td className={tdL}>नोटीस फी</td>
              {vasuliBlanks('r11')}
            </tr>
            {/* Row 12 — एकूण मागणी (grand total) */}
            <tr className="font-bold">
              <td className={tdL}>एकूण मागणी</td>
              <td className={td}>{f(mTotalAll)}</td><td className={td}>{f(totalAll)}</td><td className={td} /><td className={td} /><td className={td}>{f(ekTotalAll)}</td>
              <td className={tdL}>एकूण मागणी</td>
              {vasuliBlanks('r12')}
            </tr>
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
};

export default Namuna9Print;
