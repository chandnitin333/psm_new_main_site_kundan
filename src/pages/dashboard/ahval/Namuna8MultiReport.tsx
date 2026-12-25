import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { nodniService } from '../../../services';
import { getPublicReportData, isPublicReportMode } from '../../../utils/publicReport';
import { useReportShareUrl } from '../../../hooks/useReportShareUrl';
import { sqftToSqm, landBhandvali as kcLandBhandvali, bandkamBhandvali as kcBandkamBhandvali, karFromBhandvali, KAR_BASIS } from '../../../utils/karCalc';
import { fyLabel } from '../../../utils/fyConfig';

/* नमुना ८ (multiple) — same 3-table layout as /namuna-8-1, one block per property/page.
   Filters via sessionStorage 'namuna8Params' from the Namuna 8 ahval page. */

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

const sqmOf = (it: Row) => sqftToSqm(it.ekun_shetrafal_choras_foot);
const landBhandvali = (it: Row) => kcLandBhandvali(it.ekun_shetrafal_choras_foot, it.jaminiche_varshik_mulya);
// भांडवली = चौ.मी. × वार्षिक मूल्य × घसारा × भारांक (utils/karCalc)
  const consBhandvali = (it: Row) =>
    kcBandkamBhandvali(it.ekun_shetrafal_choras_foot, it.imaratiche_varshik_mulya, it.ghasara_dar, it.bharank);

const td = 'border border-black px-1 py-0.5 text-[11px] align-middle text-center';
const tdc = td;
const colW = [60, 60, 95, 80, 115, 50, 80, 80, 80, 80, 75, 50, 50, 80, 70, 130, 45, 45];
const tableW = colW.reduce((a, b) => a + b, 0);
const colW3 = [77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 77, 80, 45, 45];
const colW1 = [60, 60, 90, 75, 70, 60, 70, 60, 65, 65, 70, 65, 110, 75, 65, 75, 110, 80];

/* एका record मधील मालमत्तेचे वर्णन (land + बांधकाम + मनोरा) खूप rows असल्यास एका पानात बसत नाहीत.
   म्हणून descriptions ला DESC_ROWS_PER_PAGE नुसार अनेक पानांत विभागतो. प्रत्येक पानावर तेच
   header + property details राहतात; कराची रक्कम / फेरफार part प्रत्येक पानावर 0 दिसतो आणि
   खरी रक्कम फक्त शेवटच्या पानावर दिसते (म्हणजे continue होत आहे असे समजते). */
const DESC_ROWS_PER_PAGE = 8;

const RecordBlock = ({ n, loc, cy, qrUrl, blank = false }: { n: Row; loc: { district: string; taluka: string; gramPanchayat: string }; cy: number; qrUrl?: string; blank?: boolean }) => {
  // blank form: value cells रिकामे (0 सुद्धा नको), header dynamic
  const sv = (v: unknown) => (blank ? '' : s(v));
  const fv = (v: unknown) => (blank ? '' : f(v));
  const fav = (v: unknown) => (blank ? '' : fa(v));
  const blankH = blank ? { height: '30px' } : undefined;
  const land = blank ? [] : ((n.khula_bhukhand_kar_aakarani as Row[]) || []);
  const construction = blank ? [] : ((n.bandkamachi_kar_aakarani as Row[]) || []);
  const manora = blank ? [] : ((n.manoryache_kar_aakarani as Row[]) || []);
  const otherTax = (n.other_tax_calculation as Row[]) || [];
  const taxAmt = (id: number) => {
    const r = otherTax.find((t) => Number(t.tax_id) === id);
    return r && r.tax_rate != null ? Number(r.tax_rate) : 0;
  };
  const vizAmt = taxAmt(1);
  const aarogyaAmt = taxAmt(2);
  const safaiAmt = taxAmt(3);
  const samanyaPaniAmt = taxAmt(4);
  const visheshPaniAmt = taxAmt(5);
  const itarAmt = taxAmt(6);
  const gruhkarAmt = Number(n.gruhkar_v_bhumikar || 0);
  const ekunTaxAmt = vizAmt + aarogyaAmt + safaiAmt + samanyaPaniAmt + visheshPaniAmt + itarAmt;

  // ---- मालमत्तेचे वर्णन च्या सर्व rows एका array मध्ये (म्हणजे पानांत विभागता येतील) ----
  const descRows = [
    ...land.map((it, i) => (
      <tr key={`l${i}`}>
        <td className={td} colSpan={2}>{sv(it.malmatteche_prakar_name)}</td>
        <td className={tdc}>{sv(it.malmatteche_varnan_name)}</td>
        <td className={tdc}>एकूण जागा</td>
        <td className={tdc}></td>
        <td className={tdc}></td>
        <td className={tdc}>{fav(it.shetrafal_purv_paschim_foot)}</td>
        <td className={tdc}>{fav(it.shetrafal_uttar_dakshin_foot)}</td>
        <td className={tdc}>{fav(it.ekun_shetrafal_choras_foot)}</td>
        <td className={tdc}>{fav(sqmOf(it))}</td>
        <td className={tdc}>{fv(it.jaminiche_varshik_mulya)}</td>
        <td className={tdc}></td>
        <td className={tdc}></td>
        <td className={tdc}>{fv(landBhandvali(it))}</td>
        <td className={tdc}>{sv(it.aakarani_dar)}</td>
        <td className={tdc}>{fv(KAR_BASIS)}</td>
        <td className={tdc} colSpan={2}>{fv(karFromBhandvali(landBhandvali(it), it.aakarani_dar))}</td>
      </tr>
    )),
    ...construction.map((it, i) => (
      <tr key={`c${i}`}>
        <td className={td} colSpan={2}>{sv(it.malmatteche_prakar_name)}</td>
        <td className={tdc}>{sv(it.malmatteche_varnan_name)}</td>
        <td className={tdc}>{sv(it.vapar_prakar)}</td>
        <td className={tdc}>{sv(it.bandkam_majla_name)}</td>
        <td className={tdc}>{sv(it.vayoman)}</td>
        <td className={tdc}>{fav(it.shetrafal_purv_paschim_foot)}</td>
        <td className={tdc}>{fav(it.shetrafal_uttar_dakshin_foot)}</td>
        <td className={tdc}>{fav(it.ekun_shetrafal_choras_foot)}</td>
        <td className={tdc}>{fav(sqmOf(it))}</td>
        <td className={tdc}>{fv(it.imaratiche_varshik_mulya)}</td>
        <td className={tdc}>{sv(it.ghasara_dar)}</td>
        <td className={tdc}>{sv(it.bharank)}</td>
        <td className={tdc}>{fv(consBhandvali(it))}</td>
        <td className={tdc}>{sv(it.aakarani_dar)}</td>
        <td className={tdc}>{fv(KAR_BASIS)}</td>
        <td className={tdc} colSpan={2}>{fv(karFromBhandvali(consBhandvali(it), it.aakarani_dar))}</td>
      </tr>
    )),
    ...manora.map((it, i) => (
      <tr key={`m${i}`}>
        <td className={td} colSpan={2}>{sv(it.malmatteche_varnan_name)}</td>
        <td className={tdc}>{sv(it.malmatteche_prakar_name)}</td>
        <td className={tdc}>{sv(it.vapar_prakar)}</td>
        <td className={tdc}>{sv(it.manoryache_bhag_name)}</td>
        <td className={tdc}></td>
        <td className={tdc}>{fav(it.shetrafal_purv_paschim_foot)}</td>
        <td className={tdc}>{fav(it.shetrafal_uttar_dakshin_foot)}</td>
        <td className={tdc}>{fav(it.ekun_shetrafal_choras_foot)}</td>
        <td className={tdc}>{fav(sqmOf(it))}</td>
        <td className={tdc}></td>
        <td className={tdc}></td>
        <td className={tdc}></td>
        <td className={tdc}></td>
        <td className={tdc}>{sv(it.aakarani_dar)}</td>
        <td className={tdc}></td>
        <td className={tdc} colSpan={2}>{fv(Number(it.ekun_shetrafal_choras_foot || 0) * Number(it.aakarani_dar || 0) * (Number(it.majla) || 1))}</td>
      </tr>
    )),
  ];

  const pageCount = blank ? 1 : Math.max(1, Math.ceil(descRows.length / DESC_ROWS_PER_PAGE));

  const fillerRow = (key: string) => (
    <tr key={key} style={{ height: '28px' }}>
      <td className={td} colSpan={2}>&nbsp;</td>
      {Array.from({ length: 14 }).map((__, j) => <td key={j} className={tdc}>&nbsp;</td>)}
      <td className={tdc} colSpan={2}>&nbsp;</td>
    </tr>
  );

  const pages = Array.from({ length: pageCount }, (_, p) => {
    const last = p === pageCount - 1;
    const slice = blank ? [] : descRows.slice(p * DESC_ROWS_PER_PAGE, (p + 1) * DESC_ROWS_PER_PAGE);
    // फक्त blank form ला रिकाम्या ओळी; value असलेल्या पानांवर जितके rows तितकेच (pad नको)
    const fillerCount = blank ? DESC_ROWS_PER_PAGE : 0;
    // कराची रक्कम / फेरफार ची values: शेवटच्या पानावरच खरी; बाकी पानांवर 0 (continue होत आहे)
    const cell = (real: unknown) => (last ? fv(real) : '0');

    return (
      <div className="n8m-page mx-auto" style={{ width: `${tableW}px` }} key={`page-${p}`}>
        <div className="text-center">
          <p className="font-bold text-[22px]">नमुना ८</p>
          <p className="text-[16px]">
            सन {fyLabel(cy)} ते {fyLabel(cy + 3)} या वर्षासाठी करास पात्र असलेल्या इमारती व जमिनी (खुला भूखंड) यांची कर आकारणी नोंदवही.
          </p>
          <p className="text-[16px]">सदर नोंद ग्रामपंचायत नमुना ८ पान क्रमांक __{blank ? '   ' : sv(n.anu_kramank)}__ वरून घेण्यात आली</p>
        </div>
        <div className="flex justify-between text-sm mt-1 mb-0.5">
          <span className="relative">
            {qrUrl && (
              <span style={{ position: 'absolute', bottom: '100%', left: 0, marginBottom: 2, zIndex: 10 }}>
                <QRCodeSVG value={qrUrl} size={60} level="M" marginSize={0} />
              </span>
            )}
            जिल्हा :- {loc.district}
          </span>
          <span>तालुका :- {loc.taluka}</span>
          <span>ग्रामपंचायत :- {loc.gramPanchayat}</span>
        </div>

        {/* Property details table (1) — प्रत्येक पानावर repeat */}
        <table className="table-fixed border-collapse mb-2" style={{ width: `${tableW}px` }}>
          <colgroup>{colW1.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          <tbody>
            <tr style={blankH}>
              <td className={td}>अ.क्र</td><td className={tdc}>{sv(n.anu_kramank)}</td>
              <td className={td}>मालमत्ता क्र.</td><td className={tdc}>{sv(n.malmatta_number)}</td>
              <td className={td}>वार्ड क्र.</td><td className={tdc}>{sv(n.ward_kramnak)}</td>
              <td className={td}>प्लॉट क्र.</td><td className={tdc}>{sv(n.plot_number)}</td>
              <td className={td}>खसरा न.</td><td className={tdc}>{sv(n.khasara_number)}</td>
              <td className={td}>सर्वे क्र.</td><td className={tdc}>{sv(n.survey_number)}</td>
              <td className={td}>पाणी व्यवस्ता</td><td className={tdc}>{sv(n.pinyacha_panyachi_vyavastha)}</td>
              <td className={td}>शौचालय</td><td className={tdc}>{sv(n.ghari_souychalaya)}</td>
              <td className={td}>मिळकत प्रकार</td><td className={tdc}>{sv(n.milkat_prakar)}</td>
            </tr>
            <tr style={blankH}>
              <td className={`${td} font-bold`} colSpan={2}>घरमालकाचे नाव</td>
              <td className={tdc} colSpan={7}>{sv(n.ghar_malkache_nav)}</td>
              <td className={td} rowSpan={4}>चतुर : सीमा</td>
              <td className={tdc} colSpan={2}>पूर्वेस</td>
              <td className={tdc} colSpan={6}>{sv(n.purv)}</td>
            </tr>
            <tr style={blankH}>
              <td className={`${td} font-bold`} colSpan={2}>पत्नी / मुलांचे नाव</td>
              <td className={tdc} colSpan={7}>{sv(n.patni_mulache_nav)}</td>
              <td className={tdc} colSpan={2}>पश्चिमेस</td>
              <td className={tdc} colSpan={6}>{sv(n.paschim)}</td>
            </tr>
            <tr style={blankH}>
              <td className={`${td} font-bold`} colSpan={2}>भोगवटदाराचे नाव</td>
              <td className={tdc} colSpan={7}>{sv(n.bhogavat_darache_nav)}</td>
              <td className={tdc} colSpan={2}>उत्तरेस</td>
              <td className={tdc} colSpan={6}>{sv(n.uttar)}</td>
            </tr>
            <tr style={blankH}>
              <td className={`${td} font-bold`} colSpan={2}>पत्ता</td>
              <td className={tdc} colSpan={7}>{sv(n.patta_nagar_layout_society)}</td>
              <td className={tdc} colSpan={2}>दक्षिणेस</td>
              <td className={tdc} colSpan={6}>{sv(n.dakshin)}</td>
            </tr>
            <tr>
              <td className={`${td} font-bold`} colSpan={2} rowSpan={2}>एकूण जागेचे क्षेत्रफळ</td>
              <td className={tdc}>लांबी</td><td className={tdc}>रुंदी</td>
              <td className={tdc} colSpan={2}>क्षेत्रफळ (चौ.फु.)</td>
              <td className={tdc} colSpan={2}>क्षेत्रफळ (चौ.मी.)</td>
              <td className={tdc} colSpan={2}>उर्वरित जागा (चौ.फु.)</td>
              <td className={tdc} colSpan={2}>मोबाईल</td>
              <td className={tdc} colSpan={3}>आधार कार्ड</td>
              <td className={tdc} colSpan={3}>वोटर कार्ड</td>
            </tr>
            <tr style={blankH}>
              <td className={tdc}>{fav(n.lambi)}</td><td className={tdc}>{fav(n.rundi)}</td>
              <td className={tdc} colSpan={2}>{fav(n.shetrafal_choras_foot)}</td>
              <td className={tdc} colSpan={2}>{fav(n.shetrafal_choras_meter)}</td>
              <td className={tdc} colSpan={2}>{fav(n.urvarit_khali_jaga_choras_foot)}</td>
              <td className={tdc} colSpan={2}>{sv(n.mobile_number)}</td>
              <td className={tdc} colSpan={3}>{sv(n.aadahar_card_number)}</td>
              <td className={tdc} colSpan={3}>{sv(n.matdar_card_number)}</td>
            </tr>
          </tbody>
        </table>

        {/* Taxation table (2) — या पानाचे description rows (उर्वरित pad करून समान उंची) */}
        <table className="table-fixed border-collapse mb-2" style={{ width: `${tableW}px` }}>
          <colgroup>{colW.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          <tbody>
            <tr className="font-bold bg-gray-100">
              <td className={tdc} colSpan={2}>मालमत्तेचे वर्णन</td>
              <td className={tdc}>मालमत्तेचा प्रकार</td>
              <td className={tdc}>वापराचा प्रकार</td>
              <td className={tdc}>बांधकामाचा मजला</td>
              <td className={tdc}>वय / वर्ष</td>
              <td className={tdc}>क्षेत्रफळ पु.प.</td>
              <td className={tdc}>क्षेत्रफळ उ.द.</td>
              <td className={tdc}>एकूण (चौ.फूट)</td>
              <td className={tdc}>एकूण (चौ.मी.)</td>
              <td className={tdc}>वार्षिक मूल्य</td>
              <td className={tdc}>घसारा</td>
              <td className={tdc}>भारांक</td>
              <td className={tdc}>भांडवली मूल्य</td>
              <td className={tdc}>आकारणी दर</td>
              <td className={tdc}>प्रति रु.१००० च्या भांडवली</td>
              <td className={tdc} colSpan={2}>कर आकारणी</td>
            </tr>
            {slice}
            {Array.from({ length: fillerCount }).map((_, i) => fillerRow(`fill-${p}-${i}`))}
          </tbody>
        </table>

        {/* Tax amount table (3) — values फक्त शेवटच्या पानावर; बाकी पानांवर 0 */}
        <table className="table-fixed border-collapse" style={{ width: `${tableW}px` }}>
          <colgroup>{colW3.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}</colgroup>
          <tbody>
            <tr className="font-bold bg-gray-100">
              <td className={tdc} colSpan={8}>कराची रक्क्म</td>
              <td className={tdc} colSpan={6}>अपिलाचे निकाल आणि त्यानंतर केलेले फेरफार (रुपये)</td>
              <td className={tdc} colSpan={2}>गृह व भूमीकर</td>
              <td className={tdc} colSpan={2}>{cell(gruhkarAmt)}</td>
            </tr>
            <tr className="font-bold bg-gray-100">
              <td className={tdc} colSpan={2}>गृह व भूमीकर</td>
              <td className={tdc}>वीज</td>
              <td className={tdc}>आरोग्य</td>
              <td className={tdc}>सफाई</td>
              <td className={tdc}>सा.पाणी</td>
              <td className={tdc}>वि.पाणी</td>
              <td className={tdc}>एकूण</td>
              <td className={tdc}>एकूण कर</td>
              <td className={tdc}>गृह व भूमीकर</td>
              <td className={tdc}>वीज कर</td>
              <td className={tdc}>आरोग्य</td>
              <td className={tdc}>सफाई कर</td>
              <td className={tdc}>सा.पाणी</td>
              <td className={tdc}>वि.पाणी</td>
              <td className={tdc}>एकूण</td>
              <td className={tdc} colSpan={2}>एकूण कर</td>
            </tr>
            <tr style={blankH}>
              <td className={tdc} colSpan={2}>{cell(gruhkarAmt)}</td>
              <td className={tdc}>{cell(vizAmt)}</td>
              <td className={tdc}>{cell(aarogyaAmt)}</td>
              <td className={tdc}>{cell(safaiAmt)}</td>
              <td className={tdc}>{cell(samanyaPaniAmt)}</td>
              <td className={tdc}>{cell(visheshPaniAmt)}</td>
              <td className={tdc}>{cell(ekunTaxAmt)}</td>
              <td className={tdc}>{cell(n.ekun_kar_bharne)}</td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc}></td>
              <td className={tdc} colSpan={2}></td>
            </tr>
            <tr style={blankH}>
              <td className={`${td} font-bold`} colSpan={2}>फेरफार / शेरा</td>
              <td className={`${td} text-left`} colSpan={12}>{last ? sv(n.magahun_ghat_kiva_badal) : ''}</td>
              <td className="border border-black px-1 py-1 text-[11px] font-bold text-center align-bottom" colSpan={4} rowSpan={2}>
                सचिव / सरपंच स्वाक्षरी
              </td>
            </tr>
            <tr>
              <td className="border border-black px-1 py-0.5 text-[10px] align-top text-left leading-tight" colSpan={14}>
                <span className="font-bold">टीप :-</span> १) मोक्यावर असलेल्या बांधकामनुसार कराची आकारणी करण्यात आली आहे. २) मालकी हक्का बाबाद कसलाही वाद. असल्यास किंव्हा भविष्यात उदभवल्यास तो न्यायालया मार्फत सोडवावा. ३) न्यायालयाचा निर्णय अर्जदारास व ग्रामपंचायतीला बंधनकारक राहील. ४) नामांतरण हे फक्त भोगवटदारावर कर वसुलीच्या द्रूष्टीने मंजूर करण्यात येत आहे. ५) ग्रामपंचायत कर आकारणी नमुना ८ वर नाव दर्ज झाले आहे म्हणजे घराबाबत मालकीहक्क प्राप्त होत नही. १) पक्के बांधकाम (आर.सी.सी) :- वीटा सीमेंट पक्के स्ल्याब आतुन बाहेरून रंगविलेले, टाईल्स फ्लोरिंग २) इतर पक्के बांधकाम :- लोडबेरिंग, स्ल्याब, कच्चे सिमेंट फ्लोरिंग, विटाची भिंत ३) अर्ध पक्के बांधकाम :- टीनपत्रे, सिमेंटशीट, विटाची भिंत. ४) कच्चे बांधकाम :- दगडाच्या मातीच्या भिंती, कौलारू, गवती छाप्पर.
              </td>
            </tr>
          </tbody>
        </table>
        <div className="text-right text-sm">पान नंबर : {sv(n.anu_kramank)}{pageCount > 1 ? ` (${p + 1}/${pageCount})` : ''}</div>
      </div>
    );
  });

  return <>{pages}</>;
};

const Namuna8MultiReport = () => {
  const [records, setRecords] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportYear, setReportYear] = useState<number>(new Date().getFullYear());
  const [zoom, setZoom] = useState(1);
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
    document.title = 'नमुना ८';
    let params: { ward?: string; start?: string; end?: string; year?: string } = {};
    try {
      params = JSON.parse(sessionStorage.getItem('namuna8Params') || '{}');
    } catch {
      params = {};
    }
    if (params.year && !isNaN(Number(params.year))) setReportYear(Number(params.year));
    (async () => {
      try {
        const pub = getPublicReportData<Row[]>();
        if (pub) { setRecords(pub); return; }
        const res = await nodniService.getDharkachiYadi(params.ward, params.start, params.end, '', params.year);
        if (res.success) setRecords((res.data as Row[]) || []);
      } catch (e) {
        console.error('Failed to load namuna-8 multi', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const shareParams = (() => { try { return JSON.parse(sessionStorage.getItem('namuna8Params') || '{}'); } catch { return {}; } })();
  const qrUrl = useReportShareUrl({ reportType: 'namuna8', sessionKey: 'namuna8Params', params: shareParams, data: records, enabled: !isPublicReportMode() });

  return (
    <div className="n8m-report bg-white text-black p-4" style={{ colorScheme: 'light' }}>
      <style>{`
        html, body { background: #fff !important; }
        .n8m-report { min-height: 100vh; background: #fff; }
        @media print {
          @page { size: A4 landscape; margin: 24mm 4mm 8mm 16mm; }
          html, body { background: #fff !important; }
          .no-print { display: none !important; }
          .n8m-report { zoom: 0.75; padding: 0 !important; min-height: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .n8m-wrap { overflow: visible !important; display: flex; flex-direction: column; align-items: center; }
          .n8m-zoom { zoom: 1 !important; }
          .n8m-page { page-break-after: always; page-break-inside: avoid; break-inside: avoid; }
          .n8m-page:last-child { page-break-after: auto; }
          /* print-only: enlarge cell text for readability (screen unaffected) */
          .n8m-report td { font-size: 15px !important; line-height: 1.15 !important; }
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
          <button onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))} className="flex h-8 w-8 items-center justify-center rounded text-lg font-bold text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors" title="Zoom out">−</button>
          <span className="w-14 text-center text-sm font-semibold text-gray-700 tabular-nums select-none">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)))} className="flex h-8 w-8 items-center justify-center rounded text-lg font-bold text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors" title="Zoom in">+</button>
          <button onClick={() => setZoom(1)} className="ml-1 h-8 rounded px-3 text-xs font-medium text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors" title="Reset zoom">Reset</button>
        </div>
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
                        sessionStorage.setItem('dharkachiYadiCardData', JSON.stringify(records));
                        sessionStorage.setItem('dharkachiYadiCardMeta', JSON.stringify({ year: reportYear, loc, qrUrl }));
                      } catch { /* ignore quota */ }
                      window.open(`/view-dharkachi-yadi-card?orient=${o}&variant=namuna8`, '_blank');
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

      <div className="n8m-wrap overflow-x-auto">
        <div className="n8m-zoom space-y-10 print:space-y-0" style={{ zoom }}>
          {records.length === 0 ? (
            <p className="text-center text-gray-500 py-10">
              {loading ? 'लोड होत आहे...' : 'या निवडीसाठी माहिती उपलब्ध नाही'}
            </p>
          ) : (
            <>
              {records.map((n, i) => <RecordBlock key={i} n={n} loc={loc} cy={reportYear} qrUrl={qrUrl} />)}
              {/* शेवटी एक कोरी (blank) यादी — जिल्हा/तालुका/ग्रा.पं. dynamic, बाकी हाताने भरण्यासाठी रिकामी */}
              <RecordBlock key="blank" n={{}} loc={loc} cy={reportYear} blank />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Namuna8MultiReport;
