import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Users, Home as HomeIcon, Ruler, GraduationCap, Building2,
  Phone, Mail, Bell, ArrowLeft, ArrowRight, Quote, UserCircle2, ScrollText, Check, X, Clock, Calendar, Crown,
} from 'lucide-react';
import villageService, { type VillageProfileData } from '../../services/villageService';
import { config } from '../../config';
import { SkLines } from '../../components/common/Skeleton';

const API_ORIGIN = config.api.baseUrl.replace(/\/api$/, '');
const imgUrl = (p?: string | null): string =>
  !p ? '' : /^https?:\/\//.test(p) ? p : `${API_ORIGIN}/${String(p).replace(/^\/+/, '')}`;

// --- STATIC / shared informational content (dummy generic; to be made dynamic later) ---
type Role = { emoji: string; tag: string; title: string; desc: string; more: string[] };
const ROLES: Role[] = [
  { emoji: '👑', tag: 'गावचे प्रथम नागरिक', title: 'सरपंच', desc: 'ग्रामपंचायतीचे मुख्य प्रमुख. ग्रामसभा व मासिक बैठकींचे अध्यक्षस्थान, गावाचा सर्वांगीण विकास, योजनांची अंमलबजावणी व दाखले देणे.',
    more: [
      'ग्रामसभा व मासिक बैठकींचे अध्यक्षस्थान भूषवणे.',
      'गावाच्या विकास आराखड्याची आखणी व अंमलबजावणी.',
      'शासकीय योजनांचा पाठपुरावा व लाभार्थ्यांपर्यंत वितरण.',
      'ग्रामपंचायत निधीचा योग्य, काटकसरीने व पारदर्शक वापर.',
      'दाखले व प्रमाणपत्रांना मान्यता व स्वाक्षरी.',
      'गावातील तक्रारींचे निवारण व लोकांशी संवाद.',
    ] },
  { emoji: '📝', tag: 'प्रशासकीय प्रमुख', title: 'ग्रामविकास अधिकारी', desc: 'ग्रामपंचायतीचे सचिव. नोंदी ठेवणे, कर वसुली, आर्थिक हिशेब व गाव–शासन दुवा म्हणून कार्य.',
    more: [
      'जन्म, मृत्यू व विवाह नोंदी अद्ययावत ठेवणे.',
      'घरपट्टी, पाणीपट्टी व इतर करांची आकारणी व वसुली.',
      'ग्रामपंचायतीचे आर्थिक हिशेब व लेखे ठेवणे.',
      'शासन व ग्रामपंचायत यांच्यातील अधिकृत दुवा.',
      'पत्रव्यवहार, अभिलेख व दप्तर व्यवस्थापन.',
      'ग्रामसभेच्या ठरावांची अंमलबजावणी.',
    ] },
  { emoji: '👮', tag: 'कायदा व सुव्यवस्था', title: 'पोलीस पाटील', desc: 'गावपातळीवर कायदा-सुव्यवस्था राखणे व पोलीस–ग्रामस्थ दुवा म्हणून कार्य.',
    more: [
      'गावात कायदा व सुव्यवस्था राखणे.',
      'संशयास्पद घटना व गुन्ह्यांची माहिती पोलिसांना देणे.',
      'गाव व पोलीस यंत्रणा यांच्यात समन्वय.',
      'सण-उत्सव व सभांमध्ये शांतता राखणे.',
    ] },
  { emoji: '🕊️', tag: 'शांतता समिती', title: 'तंटामुक्ती अध्यक्ष', desc: 'गावातील छोटे तंटे गावातच सामंजस्याने सोडवणे व शांतता राखणे.',
    more: [
      'गावातील तंटे सामोपचाराने व गावातच मिटवणे.',
      'तंटामुक्त गाव अभियान राबवणे.',
      'शांतता समितीचे कामकाज व बैठका.',
      'सामाजिक सलोखा व एकोपा टिकवणे.',
    ] },
  { emoji: '📜', tag: 'ग्राम सुरक्षा', title: 'कोतवाल', desc: 'महसूल व नोंदींमध्ये मदत, दवंडी देणे व जन्म-मृत्यूची माहिती देणे.',
    more: [
      'दवंडी देणे व शासकीय निरोप गावात पोहोचवणे.',
      'महसूल वसुली व नोंदींमध्ये मदत.',
      'जन्म-मृत्यूची माहिती संबंधितांना कळवणे.',
      'तलाठी व ग्रामसेवकास सहाय्य.',
    ] },
  { emoji: '👥', tag: 'लोकप्रतिनिधी', title: 'ग्रामपंचायत सदस्य', desc: 'प्रभागाचे निर्वाचित प्रतिनिधी. स्थानिक समस्या मासिक सभेत मांडणे व निधीचा योग्य वापर.',
    more: [
      'आपल्या प्रभागातील समस्या सभेत मांडणे.',
      'विकासकामांवर देखरेख व पाठपुरावा.',
      'ग्रामसभेत सक्रिय सहभाग व मतदान.',
      'निधीच्या योग्य वापरावर लक्ष ठेवणे.',
    ] },
];
// Per-card accent (tag pill colour) — cycles by index.
const ROLE_TAG_STYLES = [
  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
];
const VALUES = [
  { emoji: '🤝', title: 'प्रामाणिकपणा', desc: 'प्रत्येक कार्यात सर्वोच्च नैतिक मानकांचे पालन करतो. पारदर्शकता हाच आमचा आत्मा आहे.', tile: 'bg-rose-100 dark:bg-rose-900/30' },
  { emoji: '🫂', title: 'एकता', desc: 'जात, धर्म, पंथ विसरून आम्ही एक गाव म्हणून एकत्र आहोत.', tile: 'bg-amber-100 dark:bg-amber-900/30' },
  { emoji: '🗣️', title: 'लोकसहभाग', desc: 'गावाच्या प्रत्येक निर्णयात ग्रामस्थांचा सक्रिय सहभाग.', tile: 'bg-purple-100 dark:bg-purple-900/30' },
  { emoji: '❤️', title: 'सामाजिक दायित्व (Responsibility)', desc: 'समाजातील वंचित व दुर्बल घटकांचे रक्षण करणे आणि त्यांच्या विकासासाठी कटिबद्ध राहणे हे आमचे कर्तव्य आहे.', tile: 'bg-sky-100 dark:bg-sky-900/30' },
];
const EMERGENCY = [
  { emoji: '🚓', label: 'पोलीस', num: '100' },
  { emoji: '🚑', label: 'रुग्णवाहिका', num: '108' },
  { emoji: '🚒', label: 'अग्निशामक दल', num: '101' },
  { emoji: '⚡', label: 'महावितरण (वीज)', num: '1912' },
  { emoji: '🩸', label: 'रक्तपेढी', num: '104' },
  { emoji: '⚠️', label: 'आपत्ती व्यवस्थापन', num: '1070' },
];

// Detailed "आमच्याबद्दल" content (dummy generic; admin-editable later).
const ABOUT_DETAIL = {
  lead: 'आमच्या ग्रामपंचायतीच्या अधिकृत संकेतस्थळावर आपले हार्दिक स्वागत आहे.',
  paras: [
    'ग्रामपंचायत ही ग्रामीण भागातील स्थानिक स्वराज्याची सर्वात लहान पण महत्त्वाची घटक-संस्था आहे. गावाच्या सर्वांगीण विकासाची जबाबदारी, मूलभूत सुविधांचे नियोजन व शासकीय योजनांची अंमलबजावणी ग्रामपंचायतीमार्फत केली जाते.',
    'आमची ग्रामपंचायत पारदर्शक, लोकाभिमुख व डिजिटल कारभारासाठी कटिबद्ध आहे. घरपट्टी व पाणीपट्टीचा ऑनलाइन भरणा, विविध दाखले, तक्रार निवारण व योजनांची माहिती आता एका क्लिकवर नागरिकांना उपलब्ध आहे.',
    'गावातील प्रत्येक कुटुंबाला शुद्ध पाणी, स्वच्छता, चांगले रस्ते, शिक्षण व आरोग्य सुविधा पुरवणे आणि लोकसहभागातून एक आदर्श, स्वयंपूर्ण व पर्यावरणपूरक गाव घडवणे हेच आमचे ध्येय आहे.',
  ],
  work: [
    { emoji: '📝', title: 'प्रशासन व नोंदी', desc: 'जन्म-मृत्यू नोंदी, दाखले, मालमत्ता नोंदी व शासकीय कामकाज.' },
    { emoji: '💰', title: 'कर व वसुली', desc: 'घरपट्टी, पाणीपट्टी व इतर करांची पारदर्शक आकारणी व वसुली.' },
    { emoji: '🛠️', title: 'मूलभूत सुविधा', desc: 'रस्ते, पाणीपुरवठा, वीज, स्वच्छता व सार्वजनिक सुविधा.' },
    { emoji: '🤝', title: 'समाजकल्याण', desc: 'शासकीय योजना, महिला व दुर्बल घटकांचे कल्याण व मदत.' },
  ],
};

// Detailed "गावाचा इतिहास" content (dummy generic; admin-editable later).
const HISTORY_DETAIL = {
  paras: [
    'आमच्या गावाला समृद्ध ऐतिहासिक व सांस्कृतिक वारसा लाभला आहे. अनेक पिढ्यांपासून येथील ग्रामस्थांनी शेती, परंपरा व एकोप्याने गावाची ओळख जपली आहे.',
    'स्वातंत्र्यपूर्व काळापासून हे गाव परिसरातील एक महत्त्वाचे केंद्र राहिले आहे. काळानुरूप शिक्षण, आरोग्य व दळणवळणाच्या सुविधा वाढल्या आणि गावाने विकासाच्या दिशेने वाटचाल सुरू ठेवली.',
    'आज गाव आधुनिक सुविधा व डिजिटल सेवांचा स्वीकार करत, आपली मूळ परंपरा व मूल्ये जपत प्रगती करत आहे.',
  ],
  milestones: [
    { emoji: '🏙️', year: 'स्थापना', title: 'गावाची स्थापना', desc: 'ऐतिहासिक काळात गावाची पायाभरणी व वस्तीची सुरुवात.' },
    { emoji: '🏛️', year: 'ग्रामपंचायत', title: 'ग्रामपंचायत स्थापना', desc: 'स्थानिक स्वराज्य संस्थेची स्थापना व लोकनियुक्त कारभाराची सुरुवात.' },
    { emoji: '🛠️', year: 'सुविधा', title: 'मूलभूत सुविधा', desc: 'शाळा, रस्ते, वीज व पाणीपुरवठ्याची उभारणी.' },
    { emoji: '💻', year: 'डिजिटल', title: 'डिजिटल गाव', desc: 'ऑनलाइन सेवा, डिजिटल दाखले व पारदर्शक कारभाराकडे वाटचाल.' },
  ],
};

// "ध्येय व दृष्टी" content (dummy generic; admin-editable later).
const VISION_DETAIL = {
  vision: {
    emoji: '🌅',
    title: 'आमची दृष्टी (Vision)',
    text: 'एक आदर्श, स्वयंपूर्ण, डिजिटल व पर्यावरणपूरक गाव निर्माण करणे — जिथे प्रत्येक नागरिकाला मूलभूत सुविधा, पारदर्शक कारभार व सन्मानाचे जीवन मिळेल आणि येणाऱ्या पिढ्यांसाठी शाश्वत भविष्य घडेल.',
  },
  mission: {
    emoji: '🚀',
    title: 'आमचे ध्येय (Mission)',
    text: 'गावातील प्रत्येक कुटुंबापर्यंत शासकीय सेवा जलद व पारदर्शकपणे पोहोचवणे, स्थानिक संसाधनांचा शाश्वत वापर करून रोजगार, शिक्षण व आरोग्याच्या संधी निर्माण करणे आणि लोकसहभागातून गावाचा सर्वांगीण विकास साधणे.',
  },
  goals: [
    { emoji: '💧', text: 'प्रत्येक घरात शुद्ध नळ पाणी व स्वच्छ स्वच्छतागृह.' },
    { emoji: '🧾', text: 'सर्व दाखले व सेवा ऑनलाइन — रांगेशिवाय, घरबसल्या.' },
    { emoji: '💰', text: '१००% कर वसुली व पूर्ण पारदर्शक जमा-खर्च.' },
    { emoji: '🌳', text: 'शून्य कचरा गाव व हरित ऊर्जेचा वापर.' },
    { emoji: '🎓', text: 'दर्जेदार शिक्षण व आरोग्य सुविधा.' },
    { emoji: '🤝', text: 'महिला, युवक व शेतकऱ्यांसाठी रोजगार व कौशल्य संधी.' },
  ],
};

// "पंचायत रचना" org-tree (dummy generic; admin-editable later).
const STRUCT_TREE = {
  head: { emoji: '👑', title: 'सरपंच', sub: 'ग्रामपंचायत प्रमुख' },
  deputy: { emoji: '🎖️', title: 'उपसरपंच', sub: 'सहाय्यक प्रमुख', badge: 'प्रभाग क्र. २' },
  wards: [
    { ward: 'प्रभाग क्र. १', members: ['सौ. अ.ब.क.'] },
    { ward: 'प्रभाग क्र. २', members: ['श्री. क.ख.ग.', 'सौ. ग.घ.च.', 'सौ. च.छ.ज.'] },
    { ward: 'प्रभाग क्र. ३', members: ['सौ. ज.झ.ट.', 'श्री. ट.ठ.ड.'] },
  ],
  legend: [
    { color: 'bg-amber-500', label: 'कार्यकारी प्रमुख' },
    { color: 'bg-purple-500', label: 'सहाय्यक' },
    { color: 'bg-sky-500', label: 'प्रभाग प्रतिनिधी' },
  ],
};

// "आमच्या समित्या" — dummy generic; admin-editable later.
const COMMITTEES = [
  { emoji: '🏗️', title: 'ग्राम विकास समिती', subtitle: 'Village Development', chairman: 'ग्रामपंचायत सरपंच', schedule: 'प्रत्येक महिन्याचा पहिला सोमवार', members: 9,
    desc: 'गावाच्या सर्वांगीण विकासकामांचे नियोजन, अंमलबजावणी व देखरेख करणारी प्रमुख समिती.',
    duties: ['विकास आराखडा तयार करणे व मंजुरी', 'निधीचे नियोजन व पारदर्शक वापर', 'कामांची गुणवत्ता तपासणी', 'ग्रामसभेत प्रगती अहवाल'] },
  { emoji: '🚿', title: 'पाणीपुरवठा व स्वच्छता समिती', subtitle: 'Water Supply & Sanitation', chairman: 'ग्रामपंचायत सदस्य', schedule: 'प्रत्येक महिन्याचा दुसरा मंगळवार', members: 6,
    desc: 'गावातील शुद्ध पाणीपुरवठा, स्वच्छता व सांडपाणी व्यवस्थापन पाहणारी समिती.',
    duties: ['नळ योजनेची देखभाल', 'पाणी तपासणी व निर्जंतुकीकरण', 'स्वच्छता मोहीम', 'सांडपाणी व्यवस्थापन'] },
  { emoji: '👩‍👧', title: 'महिला व बालकल्याण समिती', subtitle: 'Women & Child Welfare', chairman: 'महिला सदस्य', schedule: 'प्रत्येक महिन्याचा तिसरा बुधवार', members: 5,
    desc: 'महिला सक्षमीकरण, अंगणवाडी व बालसंगोपन विषयक कामकाज पाहणारी समिती.',
    duties: ['अंगणवाडी देखरेख', 'महिला बचत गट प्रोत्साहन', 'बाल पोषण व लसीकरण', 'महिला सुरक्षा जनजागृती'] },
  { emoji: '🕊️', title: 'महात्मा गांधी तंटामुक्ती समिती', subtitle: 'Dispute Resolution', chairman: 'ग्रामसभेने निवडलेली प्रतिष्ठित व्यक्ती', schedule: 'गरजेनुसार', members: 3,
    desc: 'गावातील तंटे सामोपचाराने गावातच मिटवून शांतता राखणारी समिती.',
    duties: ['तंटे सामंजस्याने सोडवणे', 'तंटामुक्त गाव अभियान', 'शांतता व सलोखा', 'जनजागृती बैठका'] },
  { emoji: '📚', title: 'शिक्षण व्यवस्थापन समिती', subtitle: 'Education Committee', chairman: 'शाळा व्यवस्थापन समिती अध्यक्ष', schedule: 'मासिक स्तरावर', members: 2,
    desc: 'गावातील शाळा, ग्रंथालय व शैक्षणिक उपक्रम पाहणारी समिती.',
    duties: ['शाळा सुविधा सुधारणा', 'विद्यार्थी उपस्थिती', 'शैक्षणिक उपक्रम', 'ग्रंथालय व्यवस्थापन'] },
  { emoji: '🏥', title: 'आरोग्य व पोषण समिती', subtitle: 'Health & Nutrition', chairman: 'ग्रामपंचायत सदस्य', schedule: 'मासिक बैठक', members: 3,
    desc: 'गावातील आरोग्य, लसीकरण व पोषण विषयक कामकाज पाहणारी समिती.',
    duties: ['आरोग्य शिबिरे', 'लसीकरण मोहीम', 'पोषण आहार देखरेख', 'स्वच्छ आरोग्य जनजागृती'] },
  { emoji: '🌿', title: 'जैवविविधता व्यवस्थापन समिती', subtitle: 'Biodiversity Management', chairman: 'ग्रामपंचायत सदस्य', schedule: 'त्रैमासिक', members: 5,
    desc: 'गावातील नैसर्गिक संसाधने, वृक्ष व जैवविविधतेचे संवर्धन करणारी समिती.',
    duties: ['वृक्षारोपण व संवर्धन', 'जैवविविधता नोंदवही', 'नैसर्गिक संसाधन संरक्षण', 'पर्यावरण जनजागृती'] },
];
// Dummy member name pool for committee detail (generic; admin-editable later).
const DUMMY_NAMES = [
  'श्री. अ. भोसले', 'सौ. र. देशमुख', 'श्री. ग. पाटील', 'सौ. स. जाधव',
  'श्री. म. कदम', 'सौ. न. शिंदे', 'श्री. व. मोरे', 'सौ. क. सावंत',
  'श्री. द. गायकवाड', 'सौ. प. राऊत', 'श्री. ट. चव्हाण', 'सौ. भ. निकम',
];
// Build a committee's member list deterministically from its index.
const committeePeople = (ci: number) => {
  const roles = ['अध्यक्ष', 'सचिव', 'सदस्य', 'सदस्य'];
  const subs = ['समिती अध्यक्ष', 'सचिव / ग्रामसेवक', 'समिती सदस्य', 'समिती सदस्य'];
  return roles.map((role, k) => ({
    role,
    sub: subs[k],
    name: DUMMY_NAMES[(ci * 4 + k) % DUMMY_NAMES.length],
    phone: String(9811000000 + ci * 100 + k),
  }));
};
const COMMITTEE_TINTS = [
  { bg: 'bg-indigo-50 dark:bg-indigo-900/15 ring-indigo-100 dark:ring-indigo-900/40', sub: 'text-indigo-500 dark:text-indigo-300', link: 'text-indigo-600 dark:text-indigo-300' },
  { bg: 'bg-emerald-50 dark:bg-emerald-900/15 ring-emerald-100 dark:ring-emerald-900/40', sub: 'text-emerald-500 dark:text-emerald-300', link: 'text-emerald-600 dark:text-emerald-300' },
  { bg: 'bg-amber-50 dark:bg-amber-900/15 ring-amber-100 dark:ring-amber-900/40', sub: 'text-amber-500 dark:text-amber-300', link: 'text-amber-600 dark:text-amber-300' },
  { bg: 'bg-purple-50 dark:bg-purple-900/15 ring-purple-100 dark:ring-purple-900/40', sub: 'text-purple-500 dark:text-purple-300', link: 'text-purple-600 dark:text-purple-300' },
  { bg: 'bg-rose-50 dark:bg-rose-900/15 ring-rose-100 dark:ring-rose-900/40', sub: 'text-rose-500 dark:text-rose-300', link: 'text-rose-600 dark:text-rose-300' },
  { bg: 'bg-sky-50 dark:bg-sky-900/15 ring-sky-100 dark:ring-sky-900/40', sub: 'text-sky-500 dark:text-sky-300', link: 'text-sky-600 dark:text-sky-300' },
  { bg: 'bg-teal-50 dark:bg-teal-900/15 ring-teal-100 dark:ring-teal-900/40', sub: 'text-teal-500 dark:text-teal-300', link: 'text-teal-600 dark:text-teal-300' },
];

// "कर्मचारी" (staff) — dummy generic; admin-editable later. First = featured.
const STAFF = [
  { emoji: '📋', name: 'श्री. अ.ब.क.', designation: 'ग्रामविकास अधिकारी', qualification: 'B.A., D.Ed.', phone: '9000000001' },
  { emoji: '💰', name: 'श्री. क.ख.ग.', designation: 'कर संग्राहक', qualification: 'B.Com.', phone: '9000000002' },
  { emoji: '💻', name: 'सौ. प.फ.ब.', designation: 'संगणक परिचालक', qualification: 'BCA', phone: '9000000003' },
  { emoji: '🚰', name: 'श्री. म.न.प.', designation: 'पाणीपुरवठा कर्मचारी', qualification: '—', phone: '9000000004' },
  { emoji: '🧹', name: 'श्री. र.ल.व.', designation: 'सफाई कर्मचारी', qualification: '—', phone: '9000000005' },
  { emoji: '🔔', name: 'श्री. स.ह.क.', designation: 'शिपाई / कोतवाल', qualification: '—', phone: '9000000006' },
];

// menu → sub-menu → (optional) sub-sub-menu. Leaf items switch the visible section.
type Leaf = { label: string; id: string };
type Sub = { label: string; id?: string; items?: Leaf[] };
type MenuNode = { label: string; id?: string; items?: Sub[] };
const GP_MENU: MenuNode[] = [
  { label: 'मुख्यपृष्ठ', id: 'home' },
  { label: 'आमच्याबद्दल', items: [
    { label: 'आमच्याबद्दल', id: 'about-sec' },
    { label: 'इतिहास', id: 'history-sec' },
    { label: 'जनगणना / एका नजरेत', id: 'stats-sec' },
    { label: 'ध्येय व दृष्टी', id: 'vision-sec' },
    { label: 'भूमिका व जबाबदाऱ्या', id: 'roles-sec' },
    { label: 'पंचायत रचना', id: 'structure-sec' },
    { label: 'मूलभूत मूल्ये', id: 'values-sec' },
    { label: 'अधिकारी', items: [
      { label: 'नेते / पदाधिकारी', id: 'officials-sec' },
      { label: 'कर्मचारी', id: 'staff-sec' },
    ] },
    { label: 'आमच्या समित्या', items: [
      { label: 'सर्व समित्या', id: 'committees-sec' },
      { label: 'ग्राम विकास समिती', id: 'committee:0' },
      { label: 'पाणीपुरवठा व स्वच्छता समिती', id: 'committee:1' },
      { label: 'महिला व बालकल्याण समिती', id: 'committee:2' },
      { label: 'महात्मा गांधी तंटामुक्ती समिती', id: 'committee:3' },
      { label: 'शिक्षण व्यवस्थापन समिती', id: 'committee:4' },
      { label: 'आरोग्य व पोषण समिती', id: 'committee:5' },
      { label: 'जैवविविधता व्यवस्थापन समिती', id: 'committee:6' },
    ] },
    { label: 'संस्कृती व वारसा', items: [
      { label: 'सण व उत्सव', id: 'culture-sec' },
      { label: 'वारसा स्थळे', id: 'culture-sec' },
      { label: 'कला व संगीत', id: 'culture-sec' },
      { label: 'गौरवशाली व्यक्ती', id: 'culture-sec' },
      { label: 'बाजार व FPO', id: 'culture-sec' },
      { label: 'स्थानिक पाककृती', id: 'culture-sec' },
      { label: 'पर्यटन व होम-स्टे', id: 'culture-sec' },
      { label: 'व्हर्चुअल गॅलरी', id: 'gallery-sec' },
    ] },
    { label: 'गाव नकाशे', id: 'map-sec' },
    { label: 'ताज्या बातम्या', id: 'news-sec' },
    { label: 'गॅलरी', id: 'gallery-sec' },
    { label: 'आपत्कालीन संपर्क', id: 'emergency-sec' },
  ] },
  { label: 'विकास', items: [
    { label: 'प्रकल्प', id: 'projects-sec' },
    { label: 'उपक्रम', id: 'upakrame-sec' },
    { label: 'पायाभूत सुविधा', id: 'infra-sec' },
    { label: 'जल व्यवस्थापन', id: 'water-sec' },
    { label: 'अर्थसंकल्प', id: 'budget-sec' },
    { label: 'पर्यावरण', id: 'environment-sec' },
    { label: 'विकास डॅशबोर्ड', id: 'devdash-sec' },
  ] },
  { label: 'सेवा', items: [
    { label: 'सर्व सेवा', id: 'services-sec' },
    { label: 'प्रमाणपत्रे', items: [
      { label: 'जन्म प्रमाणपत्र', id: 'certs-sec' },
      { label: 'मृत्यू प्रमाणपत्र', id: 'certs-sec' },
      { label: 'विवाह प्रमाणपत्र', id: 'certs-sec' },
      { label: 'नमुना ८ उतारा', id: 'certs-sec' },
      { label: 'दारिद्र्य रेषा दाखला', id: 'certs-sec' },
      { label: 'येणे-बाकी नसल्याचा दाखला', id: 'certs-sec' },
      { label: 'निराधार दाखला', id: 'certs-sec' },
      { label: 'स्वयंघोषणापत्र', id: 'certs-sec' },
    ] },
    { label: 'घरपट्टी व पाणीपट्टी', id: 'tax-sec' },
    { label: 'योजना', id: 'schemes-sec' },
    { label: 'हवामान', id: 'weather-sec' },
    { label: 'वेळापत्रक', id: 'timetable-sec' },
    { label: 'माहिती अधिकार (RTI)', id: 'rti-sec' },
    { label: 'नागरिक अभिप्राय', id: 'feedback-sec' },
  ] },
  { label: 'समुदाय', items: [
    { label: 'रोजगार व कौशल्य', id: 'employment-sec' },
    { label: 'शिक्षण', id: 'education-sec' },
    { label: 'आरोग्य', id: 'health-sec' },
    { label: 'शेती', id: 'agriculture-sec' },
    { label: 'बचत गट', id: 'bachatgat-sec' },
    { label: 'उद्योग व व्यवसाय', id: 'industry-sec' },
  ] },
  { label: 'सूचना', id: 'notices-sec' },
  { label: 'संपर्क', id: 'contact-sec' },
];

// ---- Generic static content model (dummy; admin-editable later) ----
type Card = { emoji?: string; title: string; desc?: string; meta?: string };
type Block =
  | { t: 'text'; paras: string[] }
  | { t: 'cards'; cards: Card[]; cols?: string }
  | { t: 'list'; items: string[] }
  | { t: 'steps'; steps: { title: string; desc: string }[] }
  | { t: 'kv'; rows: [string, string][] }
  | { t: 'stats'; stats: { value: string; label: string; emoji?: string }[] }
  | { t: 'gallery'; tiles: string[] };
type Sec = { title: string; emoji: string; intro?: string; blocks: Block[] };

const SECTION_DATA: Record<string, Sec> = {
  'projects-sec': {
    title: 'प्रकल्प', emoji: '🚧',
    intro: 'गावात सुरू असलेले व पूर्ण झालेले विकास प्रकल्प.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🛣️', title: 'रस्ते काँक्रिटीकरण', desc: 'अंतर्गत रस्त्यांचे सिमेंट काँक्रिटीकरण.', meta: 'स्थिती: पूर्ण' },
        { emoji: '🚰', title: 'नळ पाणीपुरवठा', desc: 'हर घर जल अंतर्गत घरोघरी नळजोडणी.', meta: 'स्थिती: पूर्ण' },
        { emoji: '💡', title: 'सौर पथदिवे', desc: 'गावभर सौरऊर्जेवर चालणारे पथदिवे.', meta: 'स्थिती: सुरू' },
        { emoji: '🏢', title: 'अंगणवाडी इमारत', desc: 'नवीन अंगणवाडी इमारतीचे बांधकाम.', meta: 'स्थिती: सुरू' },
        { emoji: '🕳️', title: 'गटार / सांडपाणी योजना', desc: 'बंदिस्त गटार व सांडपाणी व्यवस्थापन.', meta: 'स्थिती: नियोजित' },
        { emoji: '🪑', title: 'ग्रामपंचायत भवन नूतनीकरण', desc: 'कार्यालय व सभागृह सुधारणा.', meta: 'स्थिती: पूर्ण' },
      ] },
    ],
  },
  'upakrame-sec': {
    title: 'उपक्रम', emoji: '🎯',
    intro: 'लोकसहभागातून राबवले जाणारे विशेष उपक्रम.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🌱', title: 'हरित गाव', desc: 'वृक्षारोपण व वृक्षसंवर्धन मोहीम.' },
        { emoji: '🧹', title: 'स्वच्छ गाव अभियान', desc: 'दर आठवड्याला श्रमदान व स्वच्छता.' },
        { emoji: '📱', title: 'डिजिटल साक्षरता', desc: 'ज्येष्ठ व महिलांसाठी मोबाइल व ऑनलाइन सेवा प्रशिक्षण.' },
        { emoji: '💧', title: 'जलसंधारण', desc: 'शोषखड्डे व रेन वॉटर हार्वेस्टिंग.' },
        { emoji: '♻️', title: 'कचरा वर्गीकरण', desc: 'ओला-सुका कचरा वेगळा गोळा करणे.' },
      ] },
    ],
  },
  'infra-sec': {
    title: 'पायाभूत सुविधा', emoji: '🛠️',
    intro: 'गावात उपलब्ध असलेल्या मूलभूत सोयी-सुविधा.',
    blocks: [
      { t: 'list', items: [
        'पक्के अंतर्गत रस्ते व पथदिवे',
        'घरोघरी नळ पाणीपुरवठा',
        '२४ तास वीजपुरवठा',
        'जिल्हा परिषद प्राथमिक व माध्यमिक शाळा',
        'प्राथमिक आरोग्य उपकेंद्र व अंगणवाडी',
        'ग्रामपंचायत भवन व सार्वजनिक सभागृह',
        'सार्वजनिक ग्रंथालय व अभ्यासिका',
        'बस थांबा व अंतर्गत वाहतूक जोडणी',
      ] },
    ],
  },
  'water-sec': {
    title: 'जल व्यवस्थापन', emoji: '🚰',
    intro: 'शुद्ध व शाश्वत पाणीपुरवठ्यासाठी गावाची व्यवस्था.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🚿', title: 'नळ पाणीपुरवठा', desc: 'हर घर जल अंतर्गत प्रत्येक घरी नळजोडणी.' },
        { emoji: '🕳️', title: 'विहिरी व बोअरवेल', desc: 'गावासाठी सामूहिक जलस्रोत.' },
        { emoji: '🧪', title: 'जलशुद्धीकरण', desc: 'नियमित पाणी तपासणी व निर्जंतुकीकरण.' },
        { emoji: '🌧️', title: 'रेन वॉटर हार्वेस्टिंग', desc: 'पावसाचे पाणी साठवण व भूजल पुनर्भरण.' },
      ] },
      { t: 'kv', rows: [
        ['नळजोडणी', '१००% (दुम्मी)'],
        ['पाणी तपासणी', 'दरमहा'],
        ['जलस्रोत', 'विहीर + बोअरवेल + योजना'],
      ] },
    ],
  },
  'budget-sec': {
    title: 'अर्थसंकल्प', emoji: '💰',
    intro: 'ग्रामपंचायतीचा वार्षिक जमा-खर्च (दुम्मी आकडे).',
    blocks: [
      { t: 'kv', rows: [
        ['एकूण जमा', '₹ ४२,००,००० (दुम्मी)'],
        ['घरपट्टी व पाणीपट्टी वसुली', '₹ १२,५०,०००'],
        ['शासकीय अनुदान', '₹ २४,००,०००'],
        ['इतर उत्पन्न', '₹ ५,५०,०००'],
        ['विकासकामांवर खर्च', '₹ २८,००,०००'],
        ['देखभाल व प्रशासन', '₹ ९,००,०००'],
      ] },
      { t: 'text', paras: ['सविस्तर अर्थसंकल्प व लेखापरीक्षण अहवाल ग्रामपंचायत कार्यालयात पाहण्यासाठी उपलब्ध आहे.'] },
    ],
  },
  'environment-sec': {
    title: 'पर्यावरण', emoji: '🌳',
    intro: 'हरित व स्वच्छ गावासाठी पर्यावरणपूरक उपक्रम.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🌲', title: 'वृक्षारोपण', desc: 'दरवर्षी सामूहिक वृक्षारोपण व संगोपन.' },
        { emoji: '♻️', title: 'घनकचरा व्यवस्थापन', desc: 'ओला-सुका कचरा वर्गीकरण व खतनिर्मिती.' },
        { emoji: '🚯', title: 'प्लास्टिक मुक्ती', desc: 'एकल-वापर प्लास्टिकवर बंदी.' },
        { emoji: '☀️', title: 'सौर ऊर्जा', desc: 'पथदिवे व कार्यालयासाठी सौरऊर्जा वापर.' },
      ] },
    ],
  },
  'devdash-sec': {
    title: 'विकास डॅशबोर्ड', emoji: '📊',
    intro: 'गावाच्या विकासाची एका दृष्टिक्षेपात प्रगती (दुम्मी).',
    blocks: [
      { t: 'stats', stats: [
        { emoji: '💰', value: '९२%', label: 'कर वसुली' },
        { emoji: '🚰', value: '१००%', label: 'नळ कनेक्शन' },
        { emoji: '🚻', value: '१००%', label: 'शौचालय' },
        { emoji: '🛣️', value: '८५%', label: 'पक्के रस्ते' },
        { emoji: '💡', value: '९८%', label: 'पथदिवे' },
        { emoji: '🌳', value: '१२००+', label: 'लावलेली झाडे' },
      ] },
    ],
  },
  'services-sec': {
    title: 'सर्व सेवा', emoji: '🧾',
    intro: 'नागरिकांसाठी ऑनलाइन व कार्यालयीन सेवा.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🏠', title: 'घरपट्टी भरणा', desc: 'ऑनलाइन घरपट्टी भरा व पावती मिळवा.' },
        { emoji: '💧', title: 'पाणीपट्टी भरणा', desc: 'पाणीपट्टीचा ऑनलाइन भरणा.' },
        { emoji: '📄', title: 'दाखले व प्रमाणपत्रे', desc: 'जन्म, मृत्यू, विवाह व इतर दाखले.' },
        { emoji: '📢', title: 'तक्रार / अभिप्राय', desc: 'तक्रार नोंदवा व स्थिती पहा.' },
        { emoji: '🗂️', title: 'नमुना ८ उतारा', desc: 'मालमत्ता नोंद उतारा मिळवा.' },
        { emoji: '📋', title: 'योजना नोंदणी', desc: 'शासकीय योजनांसाठी अर्ज.' },
      ] },
      { t: 'text', paras: ['सेवा वापरण्यासाठी नागरिक म्हणून लॉगिन करा किंवा ग्रामपंचायत कार्यालयात संपर्क साधा.'] },
    ],
  },
  'certs-sec': {
    title: 'प्रमाणपत्रे', emoji: '📄',
    intro: 'ग्रामपंचायतीमार्फत मिळणारे दाखले व आवश्यक कागदपत्रे.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '👶', title: 'जन्म प्रमाणपत्र', desc: 'रुग्णालय नोंद / आधार / पालकांचा पुरावा.' },
        { emoji: '🕯️', title: 'मृत्यू प्रमाणपत्र', desc: 'रुग्णालय/वैद्यकीय नोंद व ओळखपत्र.' },
        { emoji: '💍', title: 'विवाह प्रमाणपत्र', desc: 'विवाह पुरावा, वय व पत्ता पुरावा.' },
        { emoji: '🗂️', title: 'नमुना ८ उतारा', desc: 'मालमत्ता नोंदणीचा उतारा.' },
        { emoji: '🏷️', title: 'दारिद्र्य रेषा दाखला', desc: 'उत्पन्न व रहिवासी पुरावा.' },
        { emoji: '✅', title: 'येणे-बाकी नसल्याचा दाखला', desc: 'कर भरल्याचा पुरावा.' },
        { emoji: '🤝', title: 'निराधार दाखला', desc: 'रहिवासी व परिस्थिती पुरावा.' },
        { emoji: '📝', title: 'स्वयंघोषणापत्र', desc: 'विहित नमुन्यातील अर्ज.' },
      ] },
      { t: 'steps', steps: [
        { title: 'अर्ज करा', desc: 'ऑनलाइन किंवा कार्यालयात अर्ज व कागदपत्रे सादर करा.' },
        { title: 'पडताळणी', desc: 'ग्रामपंचायत कर्मचारी माहितीची पडताळणी करतील.' },
        { title: 'दाखला मिळवा', desc: 'मंजुरीनंतर दाखला डाउनलोड करा किंवा कार्यालयातून घ्या.' },
      ] },
    ],
  },
  'tax-sec': {
    title: 'घरपट्टी व पाणीपट्टी', emoji: '💳',
    intro: 'मालमत्ता कर व पाणीपट्टी ऑनलाइन भरण्याची सुविधा.',
    blocks: [
      { t: 'text', paras: [
        'घरपट्टी (मालमत्ता कर) व पाणीपट्टी आता घरबसल्या ऑनलाइन भरता येते. भरल्यानंतर लगेच डिजिटल पावती मिळते.',
        'थकबाकी असल्यास विहित मुदतीत भरणा केल्यास दंड टळतो.',
      ] },
      { t: 'steps', steps: [
        { title: 'मालमत्ता शोधा', desc: 'मोबाइल क्रमांक किंवा मालमत्ता क्रमांकाने आपली नोंद शोधा.' },
        { title: 'रक्कम पहा', desc: 'चालू कर व थकबाकी तपासा.' },
        { title: 'ऑनलाइन भरा', desc: 'UPI / कार्डद्वारे भरणा करून पावती मिळवा.' },
      ] },
    ],
  },
  'schemes-sec': {
    title: 'योजना', emoji: '📋',
    intro: 'नागरिकांसाठी उपलब्ध शासकीय योजना.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🏘️', title: 'घरकुल योजना', desc: 'पात्र लाभार्थ्यांना पक्के घर बांधण्यासाठी अनुदान.' },
        { emoji: '🚻', title: 'स्वच्छ भारत (शौचालय)', desc: 'वैयक्तिक शौचालय बांधकाम अनुदान.' },
        { emoji: '👵', title: 'निराधार / वृद्ध पेन्शन', desc: 'ज्येष्ठ व निराधारांना मासिक अर्थसहाय्य.' },
        { emoji: '👩‍🌾', title: 'शेतकरी योजना', desc: 'बियाणे, अवजारे व सिंचन अनुदान.' },
        { emoji: '🎓', title: 'शिष्यवृत्ती', desc: 'विद्यार्थ्यांसाठी शैक्षणिक अर्थसहाय्य.' },
        { emoji: '💼', title: 'रोजगार हमी (MGNREGA)', desc: 'ग्रामीण रोजगार हमी योजना.' },
      ] },
    ],
  },
  'weather-sec': {
    title: 'हवामान', emoji: '🌦️',
    intro: 'शेतकरी व ग्रामस्थांसाठी हवामान सल्ला.',
    blocks: [
      { t: 'text', paras: ['थेट (live) हवामान अंदाज लवकरच येथे जोडला जाईल. सध्या स्थानिक कृषी विभागाचे सल्ले पाळावेत.'] },
      { t: 'list', items: [
        'पेरणीपूर्वी हवामान अंदाज तपासा.',
        'अतिवृष्टी इशारा असल्यास पिकांची काळजी घ्या.',
        'उष्णतेच्या लाटेत पुरेसे पाणी प्या.',
      ] },
    ],
  },
  'timetable-sec': {
    title: 'कार्यालयीन वेळापत्रक', emoji: '🕒',
    intro: 'ग्रामपंचायत कार्यालयाच्या कामकाजाच्या वेळा.',
    blocks: [
      { t: 'kv', rows: [
        ['सोमवार – शुक्रवार', 'सकाळी १०:०० ते सायं. ५:३०'],
        ['शनिवार', 'सकाळी १०:०० ते दु. २:००'],
        ['रविवार व सुट्ट्या', 'बंद'],
        ['ग्रामसभा', 'दर तिमाहीत (सूचनेनुसार)'],
      ] },
    ],
  },
  'rti-sec': {
    title: 'माहिती अधिकार (RTI)', emoji: '📑',
    intro: 'माहिती अधिकार कायदा २००५ अंतर्गत माहिती मिळवण्याची प्रक्रिया.',
    blocks: [
      { t: 'steps', steps: [
        { title: 'अर्ज लिहा', desc: 'जन माहिती अधिकारी यांना विहित नमुन्यात अर्ज सादर करा.' },
        { title: 'शुल्क भरा', desc: 'विहित शुल्क भरा (दारिद्र्य रेषेखालील नागरिकांना माफ).' },
        { title: 'माहिती मिळवा', desc: '३० दिवसांच्या आत माहिती दिली जाईल.' },
      ] },
      { t: 'text', paras: ['जन माहिती अधिकारी: ग्रामविकास अधिकारी, ग्रामपंचायत कार्यालय.'] },
    ],
  },
  'feedback-sec': {
    title: 'नागरिक अभिप्राय', emoji: '✍️',
    intro: 'आपल्या सूचना व तक्रारी आमच्यासाठी मोलाच्या आहेत.',
    blocks: [
      { t: 'text', paras: [
        'सेवा सुधारण्यासाठी आपला अभिप्राय नोंदवा. तक्रार असल्यास ती नोंदवून तिची स्थिती ऑनलाइन तपासता येते.',
        'नागरिक म्हणून लॉगिन करून तक्रार / अभिप्राय नोंदवा, किंवा संपर्क विभागातील माहितीवरून संपर्क साधा.',
      ] },
    ],
  },
  'employment-sec': {
    title: 'रोजगार व कौशल्य', emoji: '💼',
    intro: 'युवक व महिलांसाठी रोजगार व कौशल्य विकास संधी.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🛠️', title: 'कौशल्य प्रशिक्षण', desc: 'शिलाई, संगणक, इलेक्ट्रिशियन इ. प्रशिक्षण.' },
        { emoji: '👷', title: 'रोजगार हमी योजना', desc: 'MGNREGA अंतर्गत स्थानिक कामे.' },
        { emoji: '🏪', title: 'स्वयंरोजगार', desc: 'छोटे व्यवसाय व कर्ज मार्गदर्शन.' },
        { emoji: '📢', title: 'रोजगार मेळावे', desc: 'वेळोवेळी नोकरी मेळाव्यांचे आयोजन.' },
      ] },
    ],
  },
  'education-sec': {
    title: 'शिक्षण', emoji: '🎓',
    intro: 'गावातील शैक्षणिक सुविधा.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🏫', title: 'जिल्हा परिषद शाळा', desc: 'प्राथमिक व माध्यमिक शिक्षण.' },
        { emoji: '🧸', title: 'अंगणवाडी', desc: 'बालशिक्षण व पोषण आहार.' },
        { emoji: '📚', title: 'ग्रंथालय व अभ्यासिका', desc: 'विद्यार्थ्यांसाठी वाचनालय.' },
        { emoji: '💻', title: 'डिजिटल वर्ग', desc: 'संगणक व ऑनलाइन शिक्षण सुविधा.' },
      ] },
    ],
  },
  'health-sec': {
    title: 'आरोग्य', emoji: '🏥',
    intro: 'ग्रामस्थांच्या आरोग्यासाठी सुविधा व उपक्रम.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🩺', title: 'प्राथमिक आरोग्य उपकेंद्र', desc: 'मूलभूत उपचार व तपासणी.' },
        { emoji: '💉', title: 'लसीकरण', desc: 'बालके व गर्भवतींचे नियमित लसीकरण.' },
        { emoji: '🧑‍⚕️', title: 'आरोग्य शिबिरे', desc: 'मोफत तपासणी व औषधवाटप.' },
        { emoji: '🚑', title: 'रुग्णवाहिका सेवा', desc: 'आपत्कालीन वाहतूक (१०८).' },
      ] },
    ],
  },
  'agriculture-sec': {
    title: 'शेती', emoji: '🌾',
    intro: 'शेतकऱ्यांसाठी माहिती व सुविधा.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🌱', title: 'पीक मार्गदर्शन', desc: 'हंगामी पिके व आधुनिक शेती तंत्र.' },
        { emoji: '💧', title: 'सिंचन सुविधा', desc: 'ठिबक व तुषार सिंचन अनुदान.' },
        { emoji: '🐄', title: 'पशुसंवर्धन', desc: 'दुग्ध व्यवसाय व पशुआरोग्य.' },
        { emoji: '🏬', title: 'बाजार जोडणी (FPO)', desc: 'शेतमाल विक्रीसाठी शेतकरी कंपनी.' },
      ] },
    ],
  },
  'bachatgat-sec': {
    title: 'बचत गट', emoji: '👛',
    intro: 'महिला सक्षमीकरणासाठी स्वयंसहाय्यता बचत गट.',
    blocks: [
      { t: 'text', paras: ['गावात कार्यरत महिला बचत गट अल्पबचत, कर्ज व लघुउद्योगांद्वारे आर्थिक स्वावलंबन साधत आहेत.'] },
      { t: 'cards', cards: [
        { emoji: '🧵', title: 'शिवणकाम गट', desc: 'कपडे व पिशव्या निर्मिती.' },
        { emoji: '🍚', title: 'अन्नप्रक्रिया गट', desc: 'पापड, लोणची व मसाले.' },
        { emoji: '🪔', title: 'हस्तकला गट', desc: 'दिवे, सजावट व हस्तकला वस्तू.' },
      ] },
    ],
  },
  'industry-sec': {
    title: 'उद्योग व व्यवसाय', emoji: '🏭',
    intro: 'गावातील स्थानिक उद्योग व व्यवसाय.',
    blocks: [
      { t: 'cards', cards: [
        { emoji: '🥛', title: 'दुग्ध व्यवसाय', desc: 'दूध संकलन व वितरण.' },
        { emoji: '🛒', title: 'किरकोळ दुकाने', desc: 'गावातील दैनंदिन गरजांची दुकाने.' },
        { emoji: '🔧', title: 'लघुउद्योग', desc: 'दुरुस्ती, वेल्डिंग व सेवा व्यवसाय.' },
        { emoji: '🌾', title: 'कृषी आधारित उद्योग', desc: 'दाळ मिल, तेल घाणा इ.' },
      ] },
    ],
  },
};

// "संस्कृती व वारसा" (/culture) — dummy generic.
const CULTURE_CATS = [
  { emoji: '🎉', title: 'इतिहास आणि सण', sub: 'परंपरा व उत्सव', tile: 'bg-amber-100 dark:bg-amber-900/30',
    desc: 'गावाची समृद्ध परंपरा व वर्षभर साजरे होणारे सण-उत्सव. एकोप्याने व उत्साहात प्रत्येक सण साजरा केला जातो.',
    points: ['गुढीपाडवा व नववर्ष स्वागत', 'गणेशोत्सव व नवरात्र', 'ग्रामदैवताची वार्षिक यात्रा', 'दिवाळी व होळी'] },
  { emoji: '🏛️', title: 'वारसा स्थळे', sub: 'ऐतिहासिक ठिकाणे', tile: 'bg-purple-100 dark:bg-purple-900/30',
    desc: 'गावातील प्राचीन वास्तू व ऐतिहासिक वारशाची साक्ष देणारी ठिकाणे.',
    points: ['प्राचीन श्री गणेश मंदिर', 'ग्रामदेवी मंदिर', 'जुनी बारव व विहिरी', 'वीरगळ व शिलालेख'] },
  { emoji: '🎵', title: 'कला आणि संगीत', sub: 'लोककला व वाद्ये', tile: 'bg-sky-100 dark:bg-sky-900/30',
    desc: 'भजन, कीर्तन, लोकनृत्य व पारंपरिक वाद्यांची गावाला मोठी परंपरा आहे.',
    points: ['भजन व कीर्तन मंडळ', 'लोकनृत्य व पथनाट्य', 'पारंपरिक वाद्ये', 'सांस्कृतिक कार्यक्रम'] },
  { emoji: '🌟', title: 'गौरवशाली व्यक्ती', sub: 'गावाचा अभिमान', tile: 'bg-rose-100 dark:bg-rose-900/30',
    desc: 'शिक्षण, क्रीडा व समाजसेवेत गावाचे नाव उंचावणाऱ्या व्यक्तींचा अभिमान.',
    points: ['शिक्षण क्षेत्रातील मान्यवर', 'क्रीडापटू', 'समाजसेवक', 'शेती व उद्योगातील अग्रणी'] },
  { emoji: '🛒', title: 'बाजार आणि FPO', sub: 'पाककृती, हस्तकला आणि शेतकरी', tile: 'bg-emerald-100 dark:bg-emerald-900/30',
    desc: 'आठवडी बाजार व शेतकरी उत्पादक कंपनी (FPO) मार्फत स्थानिक शेतमालाची विक्री.',
    points: ['आठवडी बाजार', 'शेतकरी उत्पादक कंपनी (FPO)', 'स्थानिक हस्तकला विक्री', 'सेंद्रिय शेतमाल'] },
  { emoji: '🍲', title: 'स्थानिक पाककृती आणि उत्पादने', sub: 'गावची चव आणि हस्तकला', tile: 'bg-orange-100 dark:bg-orange-900/30',
    desc: 'पुरणपोळी, भाकरी-पिठलं, ठेचा व गावरान जेवणाची खास चव आणि स्थानिक हस्तकला.',
    points: ['पुरणपोळी व गावरान जेवण', 'भाकरी-पिठलं व ठेचा', 'लोणची, पापड व मसाले', 'हस्तकला वस्तू'] },
  { emoji: '🏡', title: 'पर्यटन आणि होम स्टे', sub: 'ग्राम निवास आणि आकर्षणे', tile: 'bg-teal-100 dark:bg-teal-900/30',
    desc: 'निसर्गरम्य परिसर, शेतीपर्यटन व होम-स्टे चा अनुभव पर्यटकांना घेता येतो.',
    points: ['शेती पर्यटन (Agri-tourism)', 'होम-स्टे निवास', 'निसर्ग सहल', 'स्थानिक खाद्यसंस्कृती अनुभव'] },
  { emoji: '🖼️', title: 'व्हर्चुअल गॅलरी', sub: 'तेव्हा आणि आता फोटो', tile: 'bg-indigo-100 dark:bg-indigo-900/30',
    desc: 'गावाच्या विकासाचा प्रवास — जुने व नवे फोटो एकाच ठिकाणी.',
    points: ['जुने ऐतिहासिक फोटो', 'विकासकामांची छायाचित्रे', 'सण-उत्सव क्षणचित्रे', 'तेव्हा आणि आता तुलना'] },
  { emoji: '🎙️', title: 'गावचा आवाज', sub: 'ज्येष्ठांचे अनुभव', tile: 'bg-pink-100 dark:bg-pink-900/30',
    desc: 'गावातील ज्येष्ठ नागरिकांचे अनुभव, आठवणी व मार्गदर्शन.',
    points: ['ज्येष्ठांच्या आठवणी', 'गावाचा मौखिक इतिहास', 'परंपरांचे मार्गदर्शन', 'अनुभवकथन'] },
];
// "गावचे वैभव" — filterable highlight cards (dummy generic).
const VAIBHAV_CATS = [
  { key: 'all', emoji: '🏠', label: 'सर्व' },
  { key: 'मंदिर', emoji: '🛕', label: 'मंदिर' },
  { key: 'निसर्ग', emoji: '🌳', label: 'निसर्ग' },
  { key: 'ऐतिहासिक', emoji: '🏛️', label: 'ऐतिहासिक' },
  { key: 'सांस्कृतिक', emoji: '🎭', label: 'सांस्कृतिक' },
  { key: 'जलाशये', emoji: '💧', label: 'जलाशये' },
  { key: 'उत्सव', emoji: '🎉', label: 'उत्सव' },
];
const VAIBHAV = [
  { emoji: '🛕', title: 'श्री गणेश मंदिर', cat: 'मंदिर', special: true, read: 3, tile: 'bg-amber-100 dark:bg-amber-900/30', desc: 'नाजूक स्थापत्यकला आणि आध्यात्मिक महत्त्वासाठी प्रसिद्ध असलेले प्राचीन मंदिर. आसपासच्या गावातून भाविक येतात.' },
  { emoji: '🏞️', title: 'नदीतळावचे सौंदर्य', cat: 'निसर्ग', special: false, read: 5, tile: 'bg-emerald-100 dark:bg-emerald-900/30', desc: 'हिरव्यागार वनश्रीने वेढलेला सुंदर नैसर्गिक परिसर — निसर्गप्रेमी व छायाचित्रकारांसाठी योग्य.' },
  { emoji: '📜', title: 'प्राचीन इतिहास', cat: 'ऐतिहासिक', special: false, read: 7, tile: 'bg-orange-100 dark:bg-orange-900/30', desc: 'गावाचा ३०० वर्षांहून अधिक समृद्ध इतिहास व परंपरा जाणून घ्या.' },
  { emoji: '🏯', title: 'ग्रामदेवी मंदिर', cat: 'मंदिर', special: true, read: 4, tile: 'bg-rose-100 dark:bg-rose-900/30', desc: 'गावाचे श्रद्धास्थान — दरवर्षी यात्रा व मोठ्या उत्साहात उत्सव साजरा होतो.' },
  { emoji: '⛰️', title: 'पर्वतीय दृश्य', cat: 'निसर्ग', special: false, read: 4, tile: 'bg-teal-100 dark:bg-teal-900/30', desc: 'गावाभोवतीचे विहंगम डोंगर व शेतांचे नयनरम्य दृश्य.' },
  { emoji: '💃', title: 'पारंपरिक नृत्य', cat: 'सांस्कृतिक', special: false, read: 5, tile: 'bg-purple-100 dark:bg-purple-900/30', desc: 'सण-उत्सवात सादर होणारे लोकनृत्य व पारंपरिक कलाप्रकार.' },
  { emoji: '🏞️', title: 'गावातील तलाव', cat: 'जलाशये', special: false, read: 3, tile: 'bg-sky-100 dark:bg-sky-900/30', desc: 'सिंचन व जलसंधारणासाठी उपयुक्त असलेला गावातील प्रमुख तलाव.' },
  { emoji: '🎉', title: 'ग्रामीण उत्सव', cat: 'उत्सव', special: false, read: 6, tile: 'bg-pink-100 dark:bg-pink-900/30', desc: 'गुढीपाडवा, गणेशोत्सव व ग्रामदैवताची यात्रा मोठ्या उत्साहात साजरी होते.' },
  { emoji: '🎵', title: 'लोकसंगीत वारसा', cat: 'सांस्कृतिक', special: false, read: 4, tile: 'bg-indigo-100 dark:bg-indigo-900/30', desc: 'भजन, कीर्तन व पारंपरिक वाद्यांची गावाला मोठी परंपरा आहे.' },
];

// "ताज्या बातम्या" (/blog) — dummy generic.
const NEWS = [
  { emoji: '📱', cat: 'बातमी', title: 'डिजिटल ग्रामपंचायत: अधिकृत वेबसाईटवर स्वागत', excerpt: 'तंत्रज्ञानाचा फायदा गावालाही मिळावा या उद्देशाने ही वेबसाईट सुरू करण्यात आली आहे.', date: '२३ मार्च २०२६' },
  { emoji: '💧', cat: 'योजना', title: 'नळ पाणीपुरवठा योजना पूर्ण', excerpt: 'गावातील सर्व वॉर्डांना आता नियमित नळ पाणीपुरवठा सुरू झाला आहे.', date: '१५ जुलै २०२६' },
  { emoji: '🌳', cat: 'उपक्रम', title: 'वृक्षारोपण मोहीम यशस्वी', excerpt: 'ग्रामस्थांच्या सक्रिय सहभागाने ५०० हून अधिक झाडे लावण्यात आली.', date: '०५ जुलै २०२६' },
  { emoji: '🏫', cat: 'शिक्षण', title: 'डिजिटल शाळा उद्घाटन', excerpt: 'जिल्हा परिषद शाळेत नवीन डिजिटल वर्गखोली सुरू करण्यात आली.', date: '२० जून २०२६' },
  { emoji: '🩺', cat: 'आरोग्य', title: 'मोफत आरोग्य शिबिर', excerpt: 'गावात मोफत तपासणी व औषधवाटप शिबिर मोठ्या प्रतिसादात पार पडले.', date: '१० जून २०२६' },
  { emoji: '📢', cat: 'सूचना', title: 'ग्रामसभा बैठक जाहीर', excerpt: 'आगामी विकासकामांबाबत चर्चेसाठी ग्रामसभा बैठकीचे आयोजन.', date: '०१ जून २०२६' },
];
const NEWS_GRADS = ['from-amber-500 to-orange-600', 'from-sky-500 to-blue-600', 'from-emerald-500 to-teal-600', 'from-purple-500 to-indigo-600', 'from-rose-500 to-pink-600', 'from-teal-500 to-cyan-600'];

// "गॅलरी" (/gallery) — dummy generic photo tiles.
const GALLERY = [
  { label: 'ग्रामपंचायत भवन', cat: 'इमारत' }, { label: 'श्री गणेश मंदिर', cat: 'वारसा' },
  { label: 'गावातील तलाव', cat: 'निसर्ग' }, { label: 'वृक्षारोपण मोहीम', cat: 'उपक्रम' },
  { label: 'ग्रामसभा बैठक', cat: 'कार्यक्रम' }, { label: 'आरोग्य शिबिर', cat: 'आरोग्य' },
  { label: 'शाळा व अंगणवाडी', cat: 'शिक्षण' }, { label: 'सण-उत्सव', cat: 'संस्कृती' },
  { label: 'रस्ते व पथदिवे', cat: 'विकास' },
];

const StatCard = ({ icon: Icon, value, label }: { icon: any; value: any; label: string }) => {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 text-center shadow-md ring-1 ring-black/5 dark:ring-white/5">
      <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-600 text-white rounded-xl mb-2">
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
    </div>
  );
};

// Featured leader card (सरपंच / उपसरपंच)
const LeaderCard = ({ tint, photo, name, tag, phone, meta, badge }: { tint: 'amber' | 'primary'; photo?: string | null; name?: string; tag: string; phone?: string | null; meta?: string | null; badge?: string }) => {
  const amber = tint === 'amber';
  return (
    <div className={`relative overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5 dark:ring-white/10 hover:-translate-y-1 hover:shadow-xl transition-all ${amber ? 'bg-gradient-to-br from-amber-50 via-white to-orange-50/60 dark:from-amber-900/20 dark:via-gray-800 dark:to-gray-800' : 'bg-gradient-to-br from-primary-50 via-white to-white dark:from-primary-900/20 dark:via-gray-800 dark:to-gray-800'}`}>
      {/* top accent strip */}
      <div className={`h-1.5 w-full ${amber ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-primary-500 to-primary-700'}`} />
      {/* faded watermark */}
      {badge && <span className="pointer-events-none absolute -bottom-6 -right-3 text-[130px] leading-none opacity-[0.06] dark:opacity-[0.1] select-none">{badge}</span>}
      <div className="p-6 flex items-center gap-5">
        {/* photo with gradient ring + badge chip */}
        <div className="relative flex-shrink-0">
          <div className={`p-1 rounded-full bg-gradient-to-br ${amber ? 'from-amber-400 to-orange-500' : 'from-primary-400 to-primary-700'}`}>
            {photo ? (
              <img loading="lazy" decoding="async" src={imgUrl(photo)} alt={name || ''} className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-4 ring-white dark:ring-gray-800" />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center ring-4 ring-white dark:ring-gray-800">
                <UserCircle2 className="w-20 h-20 text-gray-300 dark:text-gray-500" />
              </div>
            )}
          </div>
          {badge && (
            <span className={`absolute -bottom-1 -right-1 w-9 h-9 rounded-full flex items-center justify-center text-lg shadow-md ring-2 ring-white dark:ring-gray-800 ${amber ? 'bg-amber-400' : 'bg-primary-500'}`}>{badge}</span>
          )}
        </div>
        <div className="min-w-0">
          <span className={`inline-block text-[11px] font-bold uppercase tracking-wide rounded-full px-3 py-1 mb-2 ${amber ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'}`}>{tag}</span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white leading-snug break-words">{name || '—'}</h3>
          {meta && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mt-1.5">
              <Clock className="w-4 h-4" />{meta}
            </div>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="mt-4 inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl px-5 py-2.5 shadow-md shadow-primary-600/25 transition-colors">
              <Phone className="w-4 h-4" />{phone}
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

// Member card (प्रभाग सदस्य)
const MemberCard = ({ photo, name, designation, phone }: { photo?: string | null; name: string; designation?: string | null; phone?: string | null }) => (
  <div className={`${card} relative overflow-hidden p-6 pt-8 text-center hover:-translate-y-1 hover:shadow-lg transition-all`}>
    {/* soft header backdrop behind the photo */}
    <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-primary-50 to-transparent dark:from-primary-900/20 pointer-events-none" />
    <div className="relative inline-block mb-3">
      <div className="p-0.5 rounded-full bg-gradient-to-br from-primary-400 to-primary-700">
        {photo ? (
          <img loading="lazy" decoding="async" src={imgUrl(photo)} alt={name} className="w-24 h-24 rounded-full object-cover ring-4 ring-white dark:ring-gray-800" />
        ) : (
          <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center ring-4 ring-white dark:ring-gray-800">
            <UserCircle2 className="w-16 h-16 text-gray-300 dark:text-gray-500" />
          </div>
        )}
      </div>
    </div>
    {designation && (
      <div><span className="inline-block text-[11px] font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-3 py-0.5 mb-1.5">{designation}</span></div>
    )}
    <div className="font-bold text-gray-900 dark:text-white leading-snug break-words">{name}</div>
    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1.5">
      <Clock className="w-3.5 h-3.5" />कार्यकाल: सद्यस्थितीत
    </div>
    {phone && (
      <a href={`tel:${phone}`} className="mt-3 inline-flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold rounded-lg px-3.5 py-1.5 transition-colors">
        <Phone className="w-3.5 h-3.5" />{phone}
      </a>
    )}
  </div>
);

// Section title header
const SecHead = ({ emoji, title, sub }: { emoji: string; title: string; sub?: string }) => (
  <div className="mb-6">
    <div className="flex items-center gap-3">
      <span className="text-3xl">{emoji}</span>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{title}</h2>
    </div>
    {sub && <p className="text-gray-500 dark:text-gray-400 mt-2">{sub}</p>}
  </div>
);

const card = 'bg-white dark:bg-gray-800 rounded-2xl shadow-md ring-1 ring-black/5 dark:ring-white/5';

// Renders one generic static section from SECTION_DATA
const GenericSection = ({ sec }: { sec: Sec }) => (
  <section>
    <SecHead emoji={sec.emoji} title={sec.title} sub={sec.intro} />
    <div className="space-y-6">
      {sec.blocks.map((b, i) => {
        if (b.t === 'text') {
          return (
            <div key={i} className={`${card} p-6 text-gray-700 dark:text-gray-300 leading-relaxed space-y-3`}>
              {b.paras.map((p, j) => <p key={j}>{p}</p>)}
            </div>
          );
        }
        if (b.t === 'cards') {
          return (
            <div key={i} className={`grid grid-cols-1 ${b.cols || 'sm:grid-cols-2 lg:grid-cols-3'} gap-5`}>
              {b.cards.map((c, j) => (
                <div key={j} className={`${card} p-6`}>
                  {c.emoji && <div className="text-3xl mb-2">{c.emoji}</div>}
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{c.title}</h3>
                  {c.desc && <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{c.desc}</p>}
                  {c.meta && <div className="mt-3 inline-block text-xs font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-3 py-1">{c.meta}</div>}
                </div>
              ))}
            </div>
          );
        }
        if (b.t === 'list') {
          return (
            <div key={i} className={`${card} p-6`}>
              <ul className="space-y-3">
                {b.items.map((it, j) => (
                  <li key={j} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-600 text-white flex-shrink-0"><Check className="w-3.5 h-3.5" /></span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }
        if (b.t === 'steps') {
          return (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {b.steps.map((s, j) => (
                <div key={j} className={`${card} p-6`}>
                  <div className="w-9 h-9 rounded-full bg-primary-600 text-white font-bold flex items-center justify-center mb-3">{j + 1}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          );
        }
        if (b.t === 'kv') {
          return (
            <div key={i} className={`${card} overflow-hidden`}>
              <table className="w-full text-sm">
                <tbody>
                  {b.rows.map(([k, v], j) => (
                    <tr key={j} className="border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <td className="px-5 py-3 font-semibold text-gray-700 dark:text-gray-300 w-1/2">{k}</td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.t === 'stats') {
          return (
            <div key={i} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {b.stats.map((s, j) => (
                <div key={j} className={`${card} p-5 text-center`}>
                  {s.emoji && <div className="text-2xl mb-1">{s.emoji}</div>}
                  <div className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">{s.value}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          );
        }
        if (b.t === 'gallery') {
          return (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {b.tiles.map((t, j) => (
                <div key={j} className="aspect-video rounded-2xl bg-gradient-to-br from-primary-500 to-primary-800 text-white flex items-center justify-center text-center text-sm font-semibold p-3 shadow-md">
                  {t}
                </div>
              ))}
            </div>
          );
        }
        return null;
      })}
    </div>
  </section>
);

const Empty = ({ emoji, title }: { emoji: string; title: string }) => (
  <section>
    <SecHead emoji={emoji} title={title} />
    <div className={`${card} p-8 text-center text-gray-500 dark:text-gray-400`}>
      माहिती लवकरच उपलब्ध होईल. (प्रशासनाकडून लवकरच जोडली जाईल.)
    </div>
  </section>
);

// which section ids belong to a top-level menu node (for active highlight)
const idsOf = (m: MenuNode): string[] => {
  if (m.id) return [m.id];
  const out: string[] = [];
  m.items?.forEach((s) => { if (s.id) out.push(s.id); s.items?.forEach((l) => out.push(l.id)); });
  return out;
};

const VillageProfile = () => {
  const { id } = useParams();
  const [data, setData] = useState<VillageProfileData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [activeSec, setActiveSec] = useState<string>('home');
  const [roleModal, setRoleModal] = useState<number | null>(null);
  const [committeeModal, setCommitteeModal] = useState<number | null>(null);
  const [cultureFilter, setCultureFilter] = useState<string>('all');
  const [cultureModal, setCultureModal] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    villageService.getVillage(id)
      .then((res) => {
        if (res?.success && res.data?.base) {
          setData(res.data);
          document.title = `${res.data.base.gram_panchayat_name} — ग्रामपंचायत`;
        } else setNotFound(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoaded(true));
  }, [id]);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="h-64 bg-gradient-to-br from-primary-700 to-primary-900" />
        <div className="container mx-auto px-4 py-10"><SkLines lines={6} /></div>
      </div>
    );
  }

  if (notFound || !data?.base) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 text-center">
        <Building2 className="w-16 h-16 text-gray-300 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">गाव सापडले नाही</h1>
        <p className="text-gray-500 mb-6">हे पान अस्तित्वात नाही किंवा अद्याप प्रकाशित झालेले नाही.</p>
        <Link to="/villages" className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold">
          सर्व गावे पहा
        </Link>
      </div>
    );
  }

  const { base, profile, officials, notices } = data;
  const p = profile || {};

  // Switch the visible section (single-page, same session — no route change) and
  // bring the content just below the sticky nav.
  const show = (secId: string) => {
    let target = secId;
    // "committee:<i>" → open the committees section AND that committee's detail modal.
    if (secId.startsWith('committee:')) {
      const i = Number(secId.split(':')[1]);
      if (!Number.isNaN(i)) setCommitteeModal(i);
      target = 'committees-sec';
    }
    setActiveSec(target);
    setOpenMenu(null);
    setOpenSub(null);
    const el = document.getElementById('gp-content');
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 112;
      window.scrollTo({ top: y > 0 ? y : 0, behavior: 'smooth' });
    }
  };

  const hasStats = !!(p.population || p.households || p.houses || p.area_hectare || p.literacy);

  // ---- render the active section ----
  const renderSection = () => {
    switch (activeSec) {
      case 'home':
        return (
          <div className="space-y-12">
            {hasStats && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard icon={Users} value={p.population} label="लोकसंख्या" />
                <StatCard icon={Users} value={p.households} label="कुटुंबे" />
                <StatCard icon={HomeIcon} value={p.houses} label="घरे" />
                <StatCard icon={Ruler} value={p.area_hectare} label="क्षेत्रफळ (हे.)" />
                <StatCard icon={GraduationCap} value={p.literacy} label="साक्षरता" />
              </div>
            )}
            {p.about_text && (
              <section>
                <SecHead emoji="🏡" title="आमच्याबद्दल" />
                <div className={`${card} p-6 text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line`}>{p.about_text}</div>
              </section>
            )}
            {(p.sarpanch_message || p.sarpanch_name) && (
              <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden">
                <Quote className="absolute top-6 right-6 w-20 h-20 text-white/10" />
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {p.sarpanch_photo && (
                    <img loading="lazy" decoding="async" src={imgUrl(p.sarpanch_photo)} alt={p.sarpanch_name || ''} className="w-28 h-28 rounded-2xl object-cover ring-4 ring-white/30 flex-shrink-0" />
                  )}
                  <div className="text-center md:text-left">
                    {p.sarpanch_message && <p className="text-lg text-primary-50 leading-relaxed mb-4">"{p.sarpanch_message}"</p>}
                    {p.sarpanch_name && (<><div className="font-bold text-xl">{p.sarpanch_name}</div><div className="text-primary-200 text-sm">सरपंच</div></>)}
                  </div>
                </div>
              </section>
            )}
            <section>
              <SecHead emoji="✨" title="ठळक वैशिष्ट्ये" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { e: '💧', t: 'शुद्ध पाणी', d: 'हर घर नळ पाणीपुरवठा' },
                  { e: '🧾', t: 'ऑनलाइन सेवा', d: 'दाखले व कर भरणा घरबसल्या' },
                  { e: '🌳', t: 'हरित गाव', d: 'वृक्षारोपण व स्वच्छता' },
                  { e: '📊', t: 'पारदर्शक कारभार', d: 'खुला जमा-खर्च' },
                ].map((f) => (
                  <div key={f.t} className={`${card} p-6 text-center`}>
                    <div className="text-4xl mb-3">{f.e}</div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-1">{f.t}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{f.d}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        );

      case 'stats-sec': {
        const num = (v: any, fb: string) => (v === 0 || v ? String(v) : fb);
        const groups: { title: string; emoji: string; tiles: { emoji: string; label: string; value: string; note?: string }[] }[] = [
          { title: 'लोकसंख्या रचना', emoji: '👥', tiles: [
            { emoji: '🧑‍🤝‍🧑', label: 'एकूण लोकसंख्या', value: num(p.population, '1,379') },
            { emoji: '🏠', label: 'एकूण कुटुंबे', value: num(p.households, '377') },
            { emoji: '🏡', label: 'एकूण घरे', value: num(p.houses, '352') },
            { emoji: '⚖️', label: 'लिंग गुणोत्तर', value: '965', note: 'स्त्री / १००० पुरुष' },
            { emoji: '👧', label: 'बाल लिंग गुणोत्तर (०–६)', value: '941', note: 'मुली / १००० मुले' },
            { emoji: '📈', label: 'सकारात्मक लिंग गुणोत्तर', value: 'होय', note: 'राज्य सरासरीपेक्षा उत्तम' },
          ] },
          { title: 'कार्यबल (Workforce)', emoji: '💼', tiles: [
            { emoji: '📊', label: 'कामगार सहभाग दर (WPR)', value: '48.5%' },
            { emoji: '👷', label: 'एकूण कामगार', value: '669' },
            { emoji: '🧑‍🌾', label: 'शेतकरी (मालक)', value: '212' },
            { emoji: '🌾', label: 'शेतमजूर', value: '238' },
            { emoji: '🛠️', label: 'मुख्य कामगार', value: '520' },
            { emoji: '🕒', label: 'सीमांत कामगार', value: '149' },
          ] },
          { title: 'सामाजिक रचना', emoji: '🏘️', tiles: [
            { emoji: '📖', label: 'साक्षरता', value: num(p.literacy, '81.36%') },
            { emoji: '🔵', label: 'अनुसूचित जाती (SC)', value: '11.2%' },
            { emoji: '🟢', label: 'अनुसूचित जमाती (ST)', value: '6.8%' },
            { emoji: '🟠', label: 'इतर मागास वर्ग (OBC)', value: '42.5%' },
            { emoji: '🟣', label: 'भटक्या-विमुक्त (VJNT)', value: '7.4%' },
            { emoji: '⚪', label: 'सर्वसाधारण / खुला', value: '32.1%' },
            { emoji: '✍️', label: 'निरक्षर लोकसंख्या', value: '253' },
            { emoji: '🎓', label: 'उच्च साक्षरता व मानवी भांडवल', value: 'उत्तम', note: 'राज्य सरासरीपेक्षा जास्त' },
          ] },
        ];
        return (
          <section>
            <SecHead emoji="📈" title="गावनिहाय आकडेवारी (जनगणना)" sub="गावाची ठळक लोकसंख्या, कार्यबल व सामाजिक आकडेवारी." />
            {/* summary strip */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-3 py-1.5">
                🆔 LGD कोड: <span className="font-bold">{(base as any).lgd_code || '—'}</span>
              </span>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-1.5">
                📅 स्रोत: जनगणना (दुम्मी आकडे — लवकरच अद्ययावत)
              </span>
            </div>

            <div className="space-y-8">
              {groups.map((g) => (
                <div key={g.title} className={`${card} p-5 md:p-6`}>
                  <div className="flex items-center gap-2.5 mb-5">
                    <span className="text-2xl">{g.emoji}</span>
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">{g.title}</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
                    {g.tiles.map((t) => (
                      <div key={t.label} className="rounded-2xl bg-gray-50 dark:bg-gray-700/40 ring-1 ring-black/5 dark:ring-white/5 p-4 text-center hover:-translate-y-0.5 hover:shadow-md transition-all">
                        <div className="text-2xl mb-1">{t.emoji}</div>
                        <div className="text-xl md:text-2xl font-extrabold text-primary-600 dark:text-primary-400 leading-tight break-words">{t.value}</div>
                        <div className="text-[11px] md:text-xs font-medium text-gray-700 dark:text-gray-300 mt-1 leading-snug">{t.label}</div>
                        {t.note && <div className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 leading-snug">{t.note}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'about-sec':
        return (
          <section>
            <SecHead emoji="🏡" title="आमच्याबद्दल" sub="आमच्या ग्रामपंचायतीविषयी थोडक्यात." />
            <div className="space-y-8">
              <div className={`${card} p-6 md:p-8`}>
                <p className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-4">{ABOUT_DETAIL.lead}</p>
                <div className="text-gray-700 dark:text-gray-300 leading-relaxed space-y-3">
                  {p.about_text && <p className="whitespace-pre-line">{p.about_text}</p>}
                  {ABOUT_DETAIL.paras.map((t, i) => <p key={i}>{t}</p>)}
                </div>
              </div>

              <div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">आम्ही काय करतो</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {ABOUT_DETAIL.work.map((w) => (
                    <div key={w.title} className={`${card} p-6`}>
                      <div className="text-3xl mb-2">{w.emoji}</div>
                      <h4 className="font-bold text-gray-900 dark:text-white mb-1">{w.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{w.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {hasStats && (
                <div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">गाव एका दृष्टिक्षेपात</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <StatCard icon={Users} value={p.population} label="लोकसंख्या" />
                    <StatCard icon={Users} value={p.households} label="कुटुंबे" />
                    <StatCard icon={HomeIcon} value={p.houses} label="घरे" />
                    <StatCard icon={Ruler} value={p.area_hectare} label="क्षेत्रफळ (हे.)" />
                    <StatCard icon={GraduationCap} value={p.literacy} label="साक्षरता" />
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'history-sec':
        return (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center justify-center w-11 h-11 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl"><ScrollText className="w-6 h-6" /></span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">गावाचा इतिहास</h2>
            </div>
            <div className="space-y-8">
              <div className={`${card} p-6 md:p-8 text-gray-700 dark:text-gray-300 leading-relaxed space-y-3`}>
                {p.history_text && <p className="whitespace-pre-line">{p.history_text}</p>}
                {HISTORY_DETAIL.paras.map((t, i) => <p key={i}>{t}</p>)}
              </div>

              <div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-6">महत्त्वाचे टप्पे</h3>
                <div className="relative">
                  {/* vertical gradient spine */}
                  <span className="absolute left-6 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary-400 via-primary-500 to-primary-700 rounded-full" aria-hidden />
                  <div className="space-y-5">
                    {HISTORY_DETAIL.milestones.map((m, i) => (
                      <div key={i} className="relative flex items-stretch gap-4 sm:gap-5">
                        {/* node */}
                        <div className="relative z-10 flex-shrink-0">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-800 text-white text-xl flex items-center justify-center shadow-lg ring-4 ring-primary-100 dark:ring-gray-800">
                            {m.emoji}
                          </div>
                        </div>
                        {/* card */}
                        <div className={`${card} flex-1 p-5 hover:-translate-y-0.5 hover:shadow-lg transition-all`}>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-2.5 py-0.5">{m.year}</span>
                            <h4 className="font-bold text-gray-900 dark:text-white">{m.title}</h4>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{m.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'map-sec':
        return (
          <section>
            {/* green hero */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-700 to-emerald-900 text-white text-center px-6 py-12 md:py-16 mb-8">
              <span className="inline-block text-xs font-semibold bg-white/15 rounded-full px-4 py-1.5 mb-4">🌍 भौगोलिक माहिती</span>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-3">गाव नकाशे</h2>
              <p className="text-emerald-100 max-w-2xl mx-auto">गावाचे भूमापन, गट नकाशे, रस्ते नकाशे आणि इतर भौगोलिक माहिती येथे उपलब्ध आहे.</p>
            </div>
            {/* map-type cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              {[
                { emoji: '🗺️', title: 'गाव भूमापन नकाशा', sub: 'सर्व्हे नंबरनिहाय भूमापन' },
                { emoji: '📐', title: 'गट नकाशा', sub: 'गट व सर्व्हे क्रमांक' },
                { emoji: '🛣️', title: 'रस्ते नकाशा', sub: 'अंतर्गत रस्ते व जोडणी' },
              ].map((m) => (
                <div key={m.title} className={`${card} p-6 text-center hover:-translate-y-1 hover:shadow-lg transition-all`}>
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-3xl mx-auto mb-3">{m.emoji}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{m.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{m.sub}</p>
                  <span className="mt-3 inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-gray-700 rounded-full px-3 py-0.5">लवकरच उपलब्ध</span>
                </div>
              ))}
            </div>
            {/* location details */}
            <div className={`${card} overflow-hidden mb-6`}>
              <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700 font-bold text-gray-900 dark:text-white">📍 भौगोलिक स्थान</div>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ['तालुका', base.taluka_name || 'दुम्मी तालुका'],
                    ['जिल्हा', base.district_name || 'दुम्मी जिल्हा'],
                    ['जवळचे शहर', 'सुमारे १८ किमी'],
                    ['जवळचे रेल्वे स्थानक', 'सुमारे २५ किमी'],
                    ['समुद्रसपाटीपासून उंची', 'सुमारे ३१० मीटर'],
                  ].map(([k, v], j) => (
                    <tr key={j} className="border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <td className="px-5 py-3 font-semibold text-gray-700 dark:text-gray-300 w-1/2">{k}</td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* notice */}
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/15 ring-1 ring-amber-200 dark:ring-amber-900/40 p-5 flex items-start gap-3">
              <span className="text-xl">ℹ️</span>
              <div>
                <div className="font-bold text-gray-900 dark:text-white mb-1">महत्त्वाची सूचना</div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">सविस्तर डिजिटल नकाशे लवकरच येथे उपलब्ध करून दिले जातील. अधिक माहितीसाठी ग्रामपंचायत कार्यालयाशी संपर्क साधा.</p>
              </div>
            </div>
          </section>
        );

      case 'news-sec':
        return (
          <section>
            <SecHead emoji="📰" title="बातम्या आणि अद्यतने" sub="गावातील ताज्या घडामोडी, योजना व घोषणांबद्दल माहिती मिळवा." />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {NEWS.map((n, i) => (
                <div key={n.title} className={`${card} overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lg transition-all`}>
                  <div className={`aspect-video bg-gradient-to-br ${NEWS_GRADS[i % NEWS_GRADS.length]} flex items-center justify-center text-5xl`}>{n.emoji}</div>
                  <div className="p-5 flex flex-col flex-1">
                    <span className="self-start text-[11px] font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-3 py-0.5 mb-2">{n.cat}</span>
                    <h3 className="font-bold text-gray-900 dark:text-white leading-snug mb-2">{n.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">{n.excerpt}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{n.date}</span>
                      <span className="inline-flex items-center gap-1"><UserCircle2 className="w-3.5 h-3.5" />प्रशासन</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'gallery-sec':
        return (
          <section>
            <SecHead emoji="🖼️" title="गॅलरी" sub="गावातील कार्यक्रम, विकासकामे व क्षणचित्रे." />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {GALLERY.map((g, i) => (
                <div key={g.label} className={`relative aspect-square rounded-2xl overflow-hidden shadow-md group bg-gradient-to-br ${NEWS_GRADS[i % NEWS_GRADS.length]}`}>
                  <span className="absolute top-2 left-2 text-[10px] font-semibold text-white/90 bg-black/25 rounded-full px-2 py-0.5">{g.cat}</span>
                  <div className="absolute inset-0 flex items-end p-3 bg-gradient-to-t from-black/50 to-transparent">
                    <span className="text-sm font-semibold text-white drop-shadow">{g.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'culture-sec':
        return (
          <section>
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-gray-700 rounded-full px-4 py-1.5 mb-3">✨ परंपरा आणि प्रगती</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">आमचे गाव — ओळख आणि संस्कृती</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">आमच्या गावाचा वारसा, निसर्गसौंदर्य आणि समृद्ध संस्कृतीचा अनुभव घ्या.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
              {CULTURE_CATS.map((c, i) => (
                <button key={c.title} onClick={() => setCultureModal(i)} className={`${card} p-6 text-center hover:-translate-y-1 hover:shadow-lg transition-all w-full`}>
                  <div className={`w-16 h-16 rounded-2xl ${c.tile} flex items-center justify-center text-3xl mx-auto mb-4`}>{c.emoji}</div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{c.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{c.sub}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400">अधिक पहा <ArrowRight className="w-4 h-4" /></span>
                </button>
              ))}
            </div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-1 text-center">गावचे वैभव</h3>
            <div className="w-16 h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full mx-auto mb-7" />
            {/* filter chips */}
            <div className="flex flex-wrap justify-center gap-2.5 mb-8">
              {VAIBHAV_CATS.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setCultureFilter(cat.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${cultureFilter === cat.key ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 ring-1 ring-black/5 dark:ring-white/10 hover:ring-amber-300'}`}
                >
                  <span>{cat.emoji}</span>{cat.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {VAIBHAV.filter((v) => cultureFilter === 'all' || v.cat === cultureFilter).map((v) => (
                <div key={v.title} className={`${card} p-6 flex flex-col hover:-translate-y-1 hover:shadow-lg transition-all`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 rounded-2xl ${v.tile} flex items-center justify-center text-2xl`}>{v.emoji}</div>
                    {v.special && <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 rounded-full px-3 py-1 tracking-wide">SPECIAL</span>}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5">{v.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">{v.desc}</p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500"><Clock className="w-3.5 h-3.5" />{v.read} मिनिट</span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400">अधिक माहिती <ArrowRight className="w-4 h-4" /></span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'committees-sec':
        return (
          <section>
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-gray-700 rounded-full px-4 py-1.5 mb-3">प्रशासकीय समित्या</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">आमच्या समित्या</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">गावाचा विकास व प्रशासकीय कामात सुसूत्रता आणण्यासाठी स्थापन केलेल्या समित्या.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {COMMITTEES.map((c, i) => {
                const t = COMMITTEE_TINTS[i % COMMITTEE_TINTS.length];
                return (
                  <div key={c.title} className={`relative overflow-hidden rounded-3xl p-6 ring-1 ${t.bg} hover:-translate-y-1 hover:shadow-lg transition-all flex flex-col`}>
                    <span className="pointer-events-none absolute -bottom-6 -right-3 text-[120px] leading-none opacity-[0.06] dark:opacity-[0.1] select-none">{c.emoji}</span>
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-800 shadow flex items-center justify-center text-2xl flex-shrink-0">{c.emoji}</div>
                      <div className="min-w-0">
                        <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-white leading-snug">{c.title}</h3>
                        <div className={`text-[11px] font-bold uppercase tracking-wide ${t.sub}`}>{c.subtitle}</div>
                      </div>
                    </div>
                    <div className="space-y-2 relative">
                      <div className="bg-white/70 dark:bg-gray-800/60 rounded-xl px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide"><Crown className="w-3 h-3" />अध्यक्ष</div>
                        <div className="text-sm text-gray-800 dark:text-gray-200 leading-snug">{c.chairman}</div>
                      </div>
                      <div className="bg-white/70 dark:bg-gray-800/60 rounded-xl px-3 py-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide"><Calendar className="w-3 h-3" />सभा वेळापत्रक</div>
                        <div className="text-sm text-gray-800 dark:text-gray-200 leading-snug">{c.schedule}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-1 relative">
                      <button onClick={() => setCommitteeModal(i)} className={`text-sm font-semibold inline-flex items-center gap-1 hover:gap-2 transition-all ${t.link}`}>
                        सविस्तर माहिती <ArrowRight className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 bg-white/70 dark:bg-gray-800/60 rounded-full px-2.5 py-0.5">{c.members} सदस्य</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'staff-sec': {
        const [lead, ...restStaff] = STAFF;
        return (
          <section>
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-gray-700 rounded-full px-4 py-1.5 mb-3">कर्मचारी माहिती</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">ग्रामपंचायत कर्मचारी</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">प्रशासकीय कामकाज पाहणारे कर्मचारी.</p>
            </div>

            {/* Featured — ग्रामविकास अधिकारी */}
            <div className="max-w-3xl mx-auto mb-10">
              <div className="relative overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5 dark:ring-white/10 bg-gradient-to-br from-primary-50 via-white to-white dark:from-primary-900/20 dark:via-gray-800 dark:to-gray-800">
                <div className="h-1.5 w-full bg-gradient-to-r from-primary-500 to-primary-700" />
                <div className="p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-gray-700 flex items-center justify-center text-5xl flex-shrink-0 ring-4 ring-white dark:ring-gray-800">{lead.emoji}</div>
                  <div className="min-w-0">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wide rounded-full px-3 py-1 mb-2 bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">{lead.designation}</span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white leading-snug break-words">{lead.name}</h3>
                    <div className="flex items-center justify-center sm:justify-start gap-1.5 text-sm text-gray-500 dark:text-gray-400 mt-1.5">
                      <GraduationCap className="w-4 h-4" />{lead.qualification}
                    </div>
                    <a href={`tel:${lead.phone}`} className="mt-4 inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl px-5 py-2.5 shadow-md shadow-primary-600/25 transition-colors">
                      <Phone className="w-4 h-4" />{lead.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Staff grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {restStaff.map((s) => (
                <div key={s.name} className={`${card} p-6 pt-8 text-center hover:-translate-y-1 hover:shadow-lg transition-all`}>
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-gray-700 flex items-center justify-center text-3xl mx-auto mb-3 ring-4 ring-white dark:ring-gray-800">{s.emoji}</div>
                  <span className="inline-block text-[11px] font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-gray-700 rounded-full px-3 py-0.5 mb-1.5">{s.designation}</span>
                  <div className="font-bold text-gray-900 dark:text-white leading-snug break-words">{s.name}</div>
                  {s.qualification && s.qualification !== '—' && (
                    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <GraduationCap className="w-3.5 h-3.5" />{s.qualification}
                    </div>
                  )}
                  <a href={`tel:${s.phone}`} className="mt-3 inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 hover:text-primary-700 text-sm font-semibold">
                    <Phone className="w-3.5 h-3.5" />{s.phone}
                  </a>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'officials-sec': {
        const dz = (d?: string | null) => (d || '');
        // Pick सरपंच / उपसरपंच from the officials list by designation.
        const sarpanchOfficial = officials.find((o) => dz(o.designation).includes('सरपंच') && !dz(o.designation).includes('उप')) || null;
        const deputyOfficial = officials.find((o) => dz(o.designation).includes('उपसरपंच')) || null;
        // सरपंच featured — from officials if present, else fall back to profile.
        const sarpanchCard = sarpanchOfficial
          ? { name: sarpanchOfficial.name, photo: sarpanchOfficial.photo, phone: (sarpanchOfficial.phone || p.phone) as string | undefined }
          : (p.sarpanch_name || p.sarpanch_photo)
            ? { name: p.sarpanch_name as string, photo: p.sarpanch_photo as string | undefined, phone: p.phone as string | undefined }
            : null;
        const featuredIds = new Set<number | undefined>([sarpanchOfficial?.id, deputyOfficial?.id].filter((x) => x != null) as number[]);
        const rest = officials.filter((o) => !featuredIds.has(o.id));
        if (!sarpanchCard && officials.length === 0) return <Empty emoji="🧑‍💼" title="नेते / पदाधिकारी" />;
        return (
          <section>
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-gray-700 rounded-full px-4 py-1.5 mb-3">निवडून आलेले प्रतिनिधी</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">आपले नेते ओळखा</h2>
            </div>

            {/* Featured — सरपंच / उपसरपंच */}
            {(sarpanchCard || deputyOfficial) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {sarpanchCard && (
                  <LeaderCard tint="amber" photo={sarpanchCard.photo} name={sarpanchCard.name} tag="सरपंच" phone={sarpanchCard.phone} meta="कार्यकाल: सद्यस्थितीत" badge="👑" />
                )}
                {deputyOfficial && (
                  <LeaderCard tint="primary" photo={deputyOfficial.photo} name={deputyOfficial.name} tag={deputyOfficial.designation || 'उपसरपंच'} phone={deputyOfficial.phone} meta="कार्यकाल: सद्यस्थितीत" badge="🎖️" />
                )}
              </div>
            )}

            {/* सदस्य grid */}
            {rest.length > 0 && (
              <>
                <h3 className="text-center text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-6">प्रभाग सदस्य</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {rest.map((o) => (
                    <MemberCard key={o.id} photo={o.photo} name={o.name} designation={o.designation} phone={o.phone} />
                  ))}
                </div>
              </>
            )}
          </section>
        );
      }

      case 'notices-sec':
        return notices.length > 0 ? (
          <section>
            <SecHead emoji="🔔" title="सूचना" />
            <div className="space-y-3">
              {notices.map((n) => (
                <div key={n.id} className={`${card} p-5`}>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-primary-600 dark:text-primary-400"><Bell className="w-5 h-5" /></span>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{n.title}</h3>
                      {n.body && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{n.body}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : <Empty emoji="🔔" title="सूचना" />;

      case 'roles-sec':
        return (
          <section>
            <SecHead emoji="🧭" title="भूमिका व जबाबदाऱ्या" sub="गावाच्या कारभारातील प्रमुख पदे व त्यांची कार्ये." />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {ROLES.map((r, i) => (
                <div key={r.title} className={`${card} relative overflow-hidden p-6 flex flex-col group hover:-translate-y-1 hover:shadow-lg transition-all`}>
                  {/* faded watermark emoji */}
                  <span className="pointer-events-none absolute -bottom-5 -right-2 text-[130px] leading-none opacity-[0.06] dark:opacity-[0.09] select-none">{r.emoji}</span>
                  {/* raised icon tile */}
                  <div className="w-16 h-16 rounded-2xl bg-white dark:bg-gray-700 shadow-lg ring-1 ring-black/5 dark:ring-white/10 flex items-center justify-center text-3xl mb-4">{r.emoji}</div>
                  <span className={`self-start text-[11px] font-semibold rounded-full px-3 py-1 mb-2 ${ROLE_TAG_STYLES[i % ROLE_TAG_STYLES.length]}`}>{r.tag}</span>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{r.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">{r.desc}</p>
                  {r.more.length > 0 && (
                    <button
                      onClick={() => setRoleModal(i)}
                      className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between w-full"
                    >
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">तपशील पहा</span>
                      <span className="w-9 h-9 rounded-full bg-primary-50 dark:bg-gray-700 text-primary-600 dark:text-primary-300 flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case 'structure-sec':
        return (
          <section>
            <SecHead emoji="🏛️" title="पंचायत रचना" sub="ग्रामपंचायतीची संघटनात्मक रचना (Organizational Structure)." />
            <div className="rounded-3xl p-6 md:p-10 bg-gradient-to-br from-gray-900 via-primary-900 to-gray-900 shadow-xl">
              {/* Level 1 — सरपंच */}
              <div className="flex flex-col items-center">
                <div className="w-56 max-w-full rounded-2xl p-5 text-center text-white bg-gradient-to-br from-amber-500 to-orange-600 shadow-[0_0_30px_-5px_rgba(245,158,11,0.6)]">
                  <div className="text-3xl mb-1">{STRUCT_TREE.head.emoji}</div>
                  <div className="text-lg font-extrabold">{STRUCT_TREE.head.title}</div>
                  <div className="text-xs text-white/80 mt-0.5">{STRUCT_TREE.head.sub}</div>
                </div>
                {/* connector */}
                <div className="w-0.5 h-8 my-1 bg-gradient-to-b from-amber-400 to-purple-500 relative">
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-purple-500" />
                </div>
                {/* Level 2 — उपसरपंच */}
                <div className="w-56 max-w-full rounded-2xl p-5 text-center text-white bg-gradient-to-br from-purple-500 to-purple-700 shadow-[0_0_30px_-5px_rgba(168,85,247,0.6)]">
                  <div className="text-3xl mb-1">{STRUCT_TREE.deputy.emoji}</div>
                  <div className="text-lg font-extrabold">{STRUCT_TREE.deputy.title}</div>
                  <div className="text-xs text-white/80 mt-0.5">{STRUCT_TREE.deputy.sub}</div>
                  {STRUCT_TREE.deputy.badge && (
                    <div className="mt-2 inline-block text-[11px] font-semibold bg-white/20 rounded-full px-3 py-0.5">{STRUCT_TREE.deputy.badge}</div>
                  )}
                </div>
                {/* small screens: single vertical line down to the (stacked) wards */}
                <div className="lg:hidden w-0.5 h-8 my-1 bg-sky-500/70 relative">
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-sky-500" />
                </div>
              </div>

              {/* large screens: branch connector from उपसरपंच to EVERY प्रभाग */}
              {(() => {
                const n = STRUCT_TREE.wards.length;
                const inset = `${(0.5 / n) * 100}%`; // half a column from each edge
                return (
                  <div className="hidden lg:block relative h-14">
                    {/* stem down from उपसरपंच centre */}
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-7 bg-sky-500/70" />
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-purple-500" />
                    {/* horizontal bus spanning first→last column centre */}
                    <span className="absolute top-7 h-0.5 bg-sky-500/70" style={{ left: inset, right: inset }} />
                    {/* one drop into each प्रभाग */}
                    {STRUCT_TREE.wards.map((w, i) => {
                      const left = `${((i + 0.5) / n) * 100}%`;
                      return (
                        <span key={w.ward}>
                          <span className="absolute w-0.5 h-7 bg-sky-500/70" style={{ top: '1.75rem', left, transform: 'translateX(-50%)' }} />
                          <span className="absolute w-2.5 h-2.5 rounded-full bg-sky-500" style={{ top: '3.25rem', left, transform: 'translateX(-50%)' }} />
                        </span>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Level 3 — प्रभाग प्रतिनिधी groups */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {STRUCT_TREE.wards.map((w) => (
                  <div key={w.ward} className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-sky-300">{w.ward}</span>
                      <span className="text-[11px] text-white/60 bg-white/10 rounded-full px-2 py-0.5">{w.members.length} सदस्य</span>
                    </div>
                    <div className="space-y-2">
                      {w.members.map((m) => (
                        <div key={m} className="flex items-center gap-2.5 bg-white/5 rounded-xl px-3 py-2">
                          <UserCircle2 className="w-7 h-7 text-sky-300 flex-shrink-0" />
                          <span className="text-sm text-white/90">{m}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8">
                {STRUCT_TREE.legend.map((l) => (
                  <span key={l.label} className="inline-flex items-center gap-2 text-sm text-white/80">
                    <span className={`w-3 h-3 rounded-full ${l.color}`} />{l.label}
                  </span>
                ))}
              </div>
            </div>
          </section>
        );

      case 'vision-sec':
        return (
          <section>
            <SecHead emoji="🎯" title="ध्येय व दृष्टी" sub="गावाच्या शाश्वत व सर्वसमावेशक विकासासाठी आमची दिशा." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="rounded-3xl p-7 md:p-8 text-white bg-gradient-to-br from-amber-500 to-orange-600 shadow-xl relative overflow-hidden">
                <div className="text-5xl mb-3">{VISION_DETAIL.vision.emoji}</div>
                <h3 className="text-xl md:text-2xl font-extrabold mb-3">{VISION_DETAIL.vision.title}</h3>
                <p className="text-white/90 leading-relaxed">{VISION_DETAIL.vision.text}</p>
              </div>
              <div className="rounded-3xl p-7 md:p-8 text-white bg-gradient-to-br from-primary-600 to-primary-800 shadow-xl relative overflow-hidden">
                <div className="text-5xl mb-3">{VISION_DETAIL.mission.emoji}</div>
                <h3 className="text-xl md:text-2xl font-extrabold mb-3">{VISION_DETAIL.mission.title}</h3>
                <p className="text-white/90 leading-relaxed">{VISION_DETAIL.mission.text}</p>
              </div>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">आमची उद्दिष्टे</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {VISION_DETAIL.goals.map((g) => (
                <div key={g.text} className={`${card} p-5 flex items-start gap-3`}>
                  <span className="text-2xl flex-shrink-0">{g.emoji}</span>
                  <div className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <span className="mt-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary-600 text-white flex-shrink-0"><Check className="w-3 h-3" /></span>
                    <span className="text-sm leading-relaxed">{g.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'values-sec':
        return (
          <section>
            <div className="mb-6">
              <div className="text-sm font-semibold text-primary-600 dark:text-primary-400 mb-1">आमची ओळख</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">मूलभूत मूल्ये</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:auto-rows-fr">
              {/* featured (tall) */}
              <div className={`${card} relative overflow-hidden p-7 lg:row-span-2 flex flex-col`}>
                <span className="pointer-events-none absolute -bottom-6 -right-4 text-[150px] leading-none opacity-[0.05] dark:opacity-[0.08] select-none">{VALUES[0].emoji}</span>
                <div className={`w-16 h-16 rounded-2xl ${VALUES[0].tile} flex items-center justify-center text-3xl mb-5`}>{VALUES[0].emoji}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{VALUES[0].title}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{VALUES[0].desc}</p>
              </div>
              {/* two compact cards (top row of cols 2-3) */}
              {[VALUES[1], VALUES[2]].map((v) => (
                <div key={v.title} className={`${card} p-6`}>
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`w-12 h-12 rounded-2xl ${v.tile} flex items-center justify-center text-2xl flex-shrink-0`}>{v.emoji}</div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{v.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{v.desc}</p>
                </div>
              ))}
              {/* wide card (bottom, spanning cols 2-3) */}
              <div className={`${card} p-6 lg:col-span-2 flex items-start gap-4`}>
                <div className={`w-14 h-14 rounded-2xl ${VALUES[3].tile} flex items-center justify-center text-2xl flex-shrink-0`}>{VALUES[3].emoji}</div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{VALUES[3].title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{VALUES[3].desc}</p>
                </div>
              </div>
            </div>
          </section>
        );

      case 'emergency-sec':
        return (
          <section>
            <SecHead emoji="🆘" title="आपत्कालीन संपर्क" sub="एका क्लिकवर थेट कॉल करा. २४/७ उपलब्ध सेवा." />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {EMERGENCY.map((e) => (
                <a key={e.num} href={`tel:${e.num}`} className={`${card} p-5 text-center hover:-translate-y-1 transition-transform`}>
                  <div className="text-3xl mb-2">{e.emoji}</div>
                  <div className="font-semibold text-gray-900 dark:text-white text-sm">{e.label}</div>
                  <div className="text-lg font-extrabold text-primary-600 dark:text-primary-400 mt-1">{e.num}</div>
                </a>
              ))}
            </div>
          </section>
        );

      case 'contact-sec':
        return (p.phone || p.email || p.address) ? (
          <section>
            <SecHead emoji="📞" title="संपर्क" />
            <div className={`${card} p-6 space-y-3 text-gray-700 dark:text-gray-300`}>
              {p.address && <p className="flex items-start gap-3"><MapPin className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />{p.address}</p>}
              {p.phone && <p className="flex items-center gap-3"><Phone className="w-5 h-5 text-primary-600 flex-shrink-0" /><a href={`tel:${p.phone}`} className="hover:text-primary-600">{p.phone}</a></p>}
              {p.email && <p className="flex items-center gap-3"><Mail className="w-5 h-5 text-primary-600 flex-shrink-0" /><a href={`mailto:${p.email}`} className="hover:text-primary-600">{p.email}</a></p>}
            </div>
          </section>
        ) : <Empty emoji="📞" title="संपर्क" />;

      default:
        return SECTION_DATA[activeSec]
          ? <GenericSection sec={SECTION_DATA[activeSec]} />
          : <Empty emoji="ℹ️" title="माहिती" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        {base.panchayat_image && (
          <img loading="lazy" decoding="async" src={imgUrl(base.panchayat_image)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
        )}
        <div className="relative container mx-auto px-4 py-12 md:py-16 text-center">
          <Link to="/villages" className="inline-flex items-center gap-1.5 text-primary-100 hover:text-white text-sm mb-4">
            <ArrowLeft className="w-4 h-4" /> सर्व गावे
          </Link>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3">{base.gram_panchayat_name}</h1>
          <p className="flex items-center justify-center gap-2 text-primary-100">
            <MapPin className="w-5 h-5" />
            {[base.taluka_name && `ता. ${base.taluka_name}`, base.district_name && `जि. ${base.district_name}`].filter(Boolean).join(', ')}
          </p>
        </div>
      </section>

      {/* Per-GP navigation — sticks below the fixed header (h-16). Hover opens sub-menus;
          click switches the visible section (same page/session). Responsive: wraps on small screens. */}
      <nav className="sticky top-16 z-30 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="container mx-auto px-2 sm:px-4 flex flex-wrap items-center">
          {GP_MENU.map((m) => {
            const active = idsOf(m).includes(activeSec);
            return (
              <div
                key={m.label}
                className="relative"
                onMouseEnter={() => { if (m.items) { setOpenMenu(m.label); setOpenSub(null); } }}
                onMouseLeave={() => { setOpenMenu(null); setOpenSub(null); }}
              >
                <button
                  onClick={() => (m.items ? setOpenMenu(openMenu === m.label ? null : m.label) : m.id && show(m.id))}
                  className={`px-3 sm:px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors inline-flex items-center gap-1 ${(openMenu === m.label || active) ? 'text-primary-600 dark:text-primary-400 border-primary-600' : 'text-gray-700 dark:text-gray-200 border-transparent hover:text-primary-600 dark:hover:text-primary-400'}`}
                >
                  {m.label}{m.items && <span className="text-[10px] opacity-60">▾</span>}
                </button>
                {m.items && openMenu === m.label && (
                  <div className="absolute left-0 top-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-b-xl shadow-xl min-w-[230px] py-1 z-40">
                    {m.items.map((it) =>
                      it.items ? (
                        <div
                          key={it.label}
                          className="relative"
                          onMouseEnter={() => setOpenSub(it.label)}
                          onMouseLeave={() => setOpenSub(null)}
                        >
                          <button className={`flex w-full items-center justify-between gap-4 px-4 py-2.5 text-sm whitespace-nowrap ${openSub === it.label ? 'bg-primary-50 dark:bg-gray-700 text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300'}`}>
                            <span>{it.label}</span><span className="text-[11px] opacity-60">▸</span>
                          </button>
                          {openSub === it.label && (
                            <div className="absolute left-full top-0 -mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl min-w-[230px] py-1 z-50">
                              {it.items.map((leaf, idx) => (
                                <button
                                  key={leaf.label + idx}
                                  onClick={() => show(leaf.id)}
                                  className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-700 dark:hover:text-primary-300 whitespace-nowrap"
                                >
                                  {leaf.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          key={it.label}
                          onClick={() => it.id && show(it.id)}
                          className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:text-primary-700 dark:hover:text-primary-300 whitespace-nowrap"
                        >
                          {it.label}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
      {/* click-away backdrop to close an open menu */}
      {openMenu && <div className="fixed inset-0 z-20" onClick={() => setOpenMenu(null)} />}

      {/* Only the active section renders — single page, no scrolling through everything. */}
      <div id="gp-content" className="container mx-auto px-4 py-10">
        {renderSection()}
      </div>

      {/* Role details modal ("अधिक पहा") */}
      {roleModal !== null && ROLES[roleModal] && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setRoleModal(null)} />
          <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-hide bg-white dark:bg-gray-800 rounded-3xl shadow-2xl">
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white p-6 rounded-t-3xl relative">
              <button onClick={() => setRoleModal(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" aria-label="बंद करा">
                <X className="w-5 h-5" />
              </button>
              <div className="text-4xl mb-2">{ROLES[roleModal].emoji}</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-primary-100">{ROLES[roleModal].tag}</div>
              <h3 className="text-2xl font-extrabold mt-1">{ROLES[roleModal].title}</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-5">{ROLES[roleModal].desc}</p>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">मुख्य जबाबदाऱ्या</h4>
              <ul className="space-y-3">
                {ROLES[roleModal].more.map((m, j) => (
                  <li key={j} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-600 text-white flex-shrink-0"><Check className="w-3.5 h-3.5" /></span>
                    <span className="text-sm leading-relaxed">{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Committee details modal ("सविस्तर माहिती") */}
      {committeeModal !== null && COMMITTEES[committeeModal] && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCommitteeModal(null)} />
          <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-hide bg-white dark:bg-gray-800 rounded-3xl shadow-2xl">
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white p-6 rounded-t-3xl relative">
              <button onClick={() => setCommitteeModal(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" aria-label="बंद करा">
                <X className="w-5 h-5" />
              </button>
              <div className="text-4xl mb-2">{COMMITTEES[committeeModal].emoji}</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-primary-100">{COMMITTEES[committeeModal].subtitle}</div>
              <h3 className="text-2xl font-extrabold mt-1">{COMMITTEES[committeeModal].title}</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{COMMITTEES[committeeModal].desc}</p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-gray-50 dark:bg-gray-700/40 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide"><Crown className="w-3 h-3" />अध्यक्ष</div>
                  <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{COMMITTEES[committeeModal].chairman}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/40 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide"><Calendar className="w-3 h-3" />सभा वेळापत्रक</div>
                  <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{COMMITTEES[committeeModal].schedule}</div>
                </div>
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">मुख्य कार्ये</h4>
              <ul className="space-y-3 mb-6">
                {COMMITTEES[committeeModal].duties.map((d, j) => (
                  <li key={j} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary-600 text-white flex-shrink-0"><Check className="w-3.5 h-3.5" /></span>
                    <span className="text-sm leading-relaxed">{d}</span>
                  </li>
                ))}
              </ul>

              <h4 className="font-bold text-gray-900 dark:text-white mb-3">समिती सदस्य</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {committeePeople(committeeModal).map((m, j) => (
                  <div key={j} className="bg-gray-50 dark:bg-gray-700/40 rounded-2xl p-3 text-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 text-white text-xl font-bold flex items-center justify-center mx-auto mb-2 ring-2 ring-white dark:ring-gray-800">{m.name.replace(/^(श्री\.|सौ\.)\s*/, '').charAt(0)}</div>
                    <span className={`inline-block text-[10px] font-semibold rounded-full px-2 py-0.5 mb-1 ${j === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-primary-50 text-primary-700 dark:bg-gray-700 dark:text-primary-300'}`}>{m.role}</span>
                    <div className="text-sm font-bold text-gray-900 dark:text-white leading-snug">{m.name}</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400 mb-1.5">{m.sub}</div>
                    <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700">
                      <Phone className="w-3 h-3" />{m.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Culture category modal (आमचे गाव — ओळख आणि संस्कृती cards) */}
      {cultureModal !== null && CULTURE_CATS[cultureModal] && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCultureModal(null)} />
          <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-hide bg-white dark:bg-gray-800 rounded-3xl shadow-2xl">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-6 rounded-t-3xl relative">
              <button onClick={() => setCultureModal(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" aria-label="बंद करा">
                <X className="w-5 h-5" />
              </button>
              <div className="text-4xl mb-2">{CULTURE_CATS[cultureModal].emoji}</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-amber-100">{CULTURE_CATS[cultureModal].sub}</div>
              <h3 className="text-2xl font-extrabold mt-1">{CULTURE_CATS[cultureModal].title}</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-5">{CULTURE_CATS[cultureModal].desc}</p>
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">ठळक बाबी</h4>
              <ul className="space-y-3">
                {CULTURE_CATS[cultureModal].points.map((pt, j) => (
                  <li key={j} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-white flex-shrink-0"><Check className="w-3.5 h-3.5" /></span>
                    <span className="text-sm leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VillageProfile;
