// MAKE SENSE – Mortgage Service Proposal (A4 landscape, 2 pages, RTL)
// Usage: node build.mjs   → writes source.html + MAKE_SENSE_Mortgage_Service_Proposal.pdf + previews
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const __dir = path.dirname(fileURLToPath(import.meta.url));

/* ───────── financial engine (all numbers on the page come from here) ───────── */
const pmt = (P, r, n) => { const i = r / 12; return P * i / (1 - (1 + i) ** -n); };
const bal = (P, r, n, k) => { const i = r / 12, p = pmt(P, r, n); return k >= n ? 0 : P * (1 + i) ** k - p * ((1 + i) ** k - 1) / i; };
const P = 1_000_000;
const f = (x) => Math.round(x).toLocaleString('en-US');

// Region C – 0.2pp illustration (25y, Spitzer, fixed unlinked 5% → 4.8%)
const A = { r: .05, n: 300 }, B = { r: .048, n: 300 };
const A_pmt = pmt(P, A.r, A.n), B_pmt = pmt(P, B.r, B.n);
const A_int = A_pmt * A.n - P, B_int = B_pmt * B.n - P;
const SAVE = A_int - B_int;
// sanity: amortisation by loop must match closed form
{ let b = P; const i = A.r / 12; let tot = 0; for (let k = 0; k < A.n; k++) { const it = b * i; tot += it; b -= (A_pmt - it); }
  if (Math.abs(tot - A_int) > 0.5 || Math.abs(b) > 0.5) throw new Error('amortisation check failed'); }

// Chart 2 & 4 – 30y vs 20y, 5% fixed unlinked Spitzer
const L30 = { n: 360, p: pmt(P, .05, 360) }, L20 = { n: 240, p: pmt(P, .05, 240) };
L30.int = L30.p * 360 - P; L20.int = L20.p * 240 - P;
const b10_30 = bal(P, .05, 360, 120), b10_20 = bal(P, .05, 240, 120);
// Chart 3 – refinance before/after (25y, 5.5% → 4.8%, fixed unlinked, excl. fees)
const R_before = pmt(P, .055, 300) * 300 - P, R_after = B_int;

console.log({ A_pmt, B_pmt, A_int, B_int, SAVE, L30: [L30.p, L30.int, b10_30], L20: [L20.p, L20.int, b10_20], R_before, R_after });

/* ───────── assets ───────── */
const b64 = (p) => fs.readFileSync(path.join(__dir, p)).toString('base64');
const font = (fam, w, s, rng) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(`fonts/${fam.toLowerCase()}-${s}-${w}-normal.woff2`)}) format('woff2');unicode-range:${rng}}`;
const HE = 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
let fonts = '';
for (const w of [400, 500, 700, 800]) for (const s of ['hebrew', 'latin']) fonts += font('Heebo', w, s, s === 'hebrew' ? HE : LA);
for (const w of [700, 800]) for (const s of ['hebrew', 'latin']) fonts += font('Rubik', w, s, s === 'hebrew' ? HE : LA);
const LOGO = 'data:image/png;base64,' + b64('assets/logo.png');

/* ───────── icons (24×24, line style) ───────── */
const ic = {
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  stamp: '<rect x="4" y="3" width="13" height="18" rx="2"/><path d="M8 8h5M8 12h5M8 16h3"/><circle cx="17" cy="17" r="4" fill="#fff"/><path d="M15.5 17l1.2 1.2 2-2.4"/>',
  law: '<path d="M12 3v18M6 21h12M5 7h14"/><path d="M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  key: '<rect x="4" y="9" width="16" height="12" rx="1.5"/><path d="M8 9V6a4 4 0 018 0v3M12 14v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  flag: '<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.7 0-2.8.9-2.8 2.1 0 3 5.8 1.4 5.8 4.3 0 1.2-1.2 2.1-3 2.1-1.3 0-2.4-.5-3-1.4M12 6v2M12 16v2"/>',
  calm: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
};
const icon = (n, size = 20, sw = 1.7, col = 'currentColor') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ic[n]}</svg>`;

/* ───────── page 1 data ───────── */
const tracks = [
  { k: 'full', name: 'ליווי מלא', price: '8,500', tag: 'אני הראש והרגליים.',
    who: 'מול כל הגורמים: בנק, שמאי, ביטוח, עו״ד',
    bullets: ['אבחון, תכנון ותמהיל', 'הגשות, אישורים ותחרות בין בנקים', 'ניהול עד החתימות בבנק', 'ביטחונות, רישומים ושחרור כספים', 'ניהול התהליך עד לביצוע'],
    close: 'אתם מקבלים את ההחלטות. אני מנהל את הדרך.' },
  { k: 'part', name: 'ליווי חלקי', price: '6,500', tag: 'אני מוביל. אתם משלימים.',
    who: 'אני מול הבנקים, עד החתימות',
    bullets: ['אבחון, תכנון ותמהיל', 'הגשות, אישורים ופתיחת תיק', 'תחרות בין בנקים ומיצוי תנאי המימון', 'חתימה וקבלת מסמכי הביטחונות'],
    close: 'מכאן אני מדריך אתכם מה לעשות ולמי לפנות. אני לא פונה לגורמים נוספים.' },
  { k: 'rem', name: 'ייעוץ מרחוק', price: '4,000', tag: 'אני הראש. אתם הרגליים.',
    who: 'אני מולכם בלבד, לא מול גורמים נוספים',
    bullets: ['אבחון ובחינת יכולת החזר', 'תכנון אסטרטגיית מימון', 'בניית תמהיל וסימולציות', 'ליווי טלפוני לאורך כל התהליך'],
    close: 'אתם מבצעים מול הבנקים ואנשי המקצוע, ואני מכוון אתכם צעד אחר צעד.',
    note: 'אין אחריות להשגת תנאי המימון מול הבנקים.' },
];
const Y = 1, N = 0, G = 2;
const rows = [
  ['אבחון ואסטרטגיית מימון לדיור ולכל מטרה', Y, Y, Y],
  ['בניית תמהיל מסלולים וסימולציות', Y, Y, Y],
  ['הגשות, אישורים ופתיחת תיק בבנק', Y, Y, G],
  ['טיפול בדרישות הבנקים', Y, Y, G],
  ['תחרות בין בנקים על הריבית ומשא ומתן', Y, Y, G],
  ['מיצוי תנאי המימון בעזרת הקשרים שלי', Y, Y, N],
  ['ניהול עד החתימות וקבלת מסמכי ביטחונות', Y, Y, N],
  ['מול שמאי, ביטוח, עו״ד וחברה משכנת', Y, G, N],
  ['ניהול ביטחונות ורישומים', Y, G, N],
  ['תזמון משיכות ושחרור כספים', Y, G, N],
  ['ניהול התהליך עד לביצוע', Y, G, N],
  ['ליווי והכוונה בפרעון הלוואות', G, G, N],
  ['מעקב משכנתה ושינויים עתידיים', Y, Y, N],
];
const mark = (v) => v === 2 ? `<span class="mk gd"><i></i></span>` : v ? `<span class="mk yes">${icon('check', 11, 3, '#fff')}</span>` : `<span class="mk no"></span>`;

// roadmap: M = manage, G = guidance, C = client
const stations = ['אבחון ואסטרטגיית מימון', 'הגשות ואישורים עקרוניים', 'בניית תמהיל', 'תחרות על הריבית ומשא ומתן', 'חתימות בבנק', 'ביטחונות והשלמות', 'שחרור כספים'];
const lanes = [
  { k: 'full', name: 'ליווי מלא', s: 'MMMMMMM' },
  { k: 'part', name: 'ליווי חלקי', s: 'MMMMMGG' },
  { k: 'rem', name: 'ייעוץ מרחוק', s: 'GGGGCCC' },
];
const dot = (t, k) => t === 'M' ? `<span class="dt m ${k}">${icon('check', 10, 3.2, '#fff')}</span>`
  : t === 'G' ? `<span class="dt g"><i></i></span>` : `<span class="dt c"></span>`;
const roadmap = lanes.map(l => {
  const last = l.s.split('').reduce((a, c, i) => c !== 'C' ? i : a, 0);
  return `<div class="lane" data-k="${l.k}"><div class="ln">${l.name}</div>
  <div class="track"><div class="bar ${l.k}" style="--n:${last}"></div>${l.s.split('').map(t => `<div class="cell">${dot(t, l.k)}</div>`).join('')}</div></div>`;
}).join('');

/* ───────── page 2 charts ───────── */
const svgOpen = (h = 92) => `<svg viewBox="0 0 220 ${h}" width="100%" direction="ltr" font-family="Heebo" font-size="9.5">`;
const col = { teal: '#19AABD', tealD: '#087D90', blue: '#0752A5', navy: '#153A60', amber: '#E8923A', grey: '#566677', light: '#DDF2F5' };

// chart 1 – schematic payment paths
function chart1() {
  const x0 = 18, x1 = 176, yb = 74, yt = 14;
  const X = (t) => x0 + (x1 - x0) * t;
  const Yv = (v) => yb - (yb - yt) * v;
  const T = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1];
  const rise = T.map(t => [X(t), Yv(.34 + .52 * t ** 1.25)]);
  const flat = [0, 1].map(t => [X(t), Yv(.6)]);
  const fall = T.map(t => [X(t), Yv(.92 - .55 * t ** .85)]);
  const pl = (a) => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  return `${svgOpen()}
  <line x1="${x0}" y1="${yb}" x2="${x1 + 4}" y2="${yb}" stroke="#C9D5E0"/><line x1="${x0}" y1="${yt - 4}" x2="${x0}" y2="${yb}" stroke="#C9D5E0"/>
  <polyline points="${pl(rise)}" fill="none" stroke="${col.amber}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${pl(flat)}" fill="none" stroke="${col.teal}" stroke-width="2.6" stroke-linecap="round"/>
  <polyline points="${pl(fall)}" fill="none" stroke="${col.blue}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <g font-weight="800" font-size="10.5">
   <text x="${x1 + 8}" y="${Yv(.86) + 3.5}" fill="#B96A1C">עולה</text>
   <text x="${x1 + 8}" y="${Yv(.6) + 3.5}" fill="${col.tealD}">יציב</text>
   <text x="${x1 + 8}" y="${Yv(.37) + 3.5}" fill="${col.blue}">פוחת</text></g>
  <circle cx="${x1}" cy="${Yv(.86)}" r="2.6" fill="${col.amber}"/><circle cx="${x1}" cy="${Yv(.6)}" r="2.6" fill="${col.teal}"/><circle cx="${x1}" cy="${Yv(.37)}" r="2.6" fill="${col.blue}"/>
  <text x="${x0}" y="${yb + 13}" fill="${col.grey}" font-size="9.5">0</text>
  <text x="${x1}" y="${yb + 13}" fill="${col.grey}" font-size="9.5" text-anchor="end">שנים</text>
  <text x="${x0 + 5}" y="${yt - 3}" fill="${col.grey}" font-size="9.5">החזר חודשי</text>
  </svg>`;
}
// chart 2 – balance 30y vs 20y
function chart2() {
  const x0 = 18, x1 = 190, yb = 74, yt = 14, T = 30;
  const X = (y) => x0 + (x1 - x0) * y / T, Yv = (b) => yb - (yb - yt) * b / P;
  const path = (n) => { const a = []; for (let y = 0; y <= Math.min(T, n / 12); y += .5) a.push(`${X(y).toFixed(1)},${Yv(bal(P, .05, n, y * 12)).toFixed(1)}`); return a.join(' '); };
  const xa = X(10), y30 = Yv(b10_30), y20 = Yv(b10_20);
  return `${svgOpen()}
  <line x1="${x0}" y1="${yb}" x2="${x1 + 4}" y2="${yb}" stroke="#C9D5E0"/><line x1="${x0}" y1="${yt - 4}" x2="${x0}" y2="${yb}" stroke="#C9D5E0"/>
  <line x1="${xa}" y1="${yt - 2}" x2="${xa}" y2="${yb}" stroke="#C9D5E0" stroke-dasharray="2 2.5"/>
  <polyline points="${path(360)}" fill="none" stroke="${col.amber}" stroke-width="2.6" stroke-linecap="round"/>
  <polyline points="${path(240)}" fill="none" stroke="${col.blue}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="${xa}" cy="${y30}" r="3" fill="${col.amber}"/><circle cx="${xa}" cy="${y20}" r="3" fill="${col.blue}"/>
  <line x1="${xa + 7}" y1="${y30}" x2="${xa + 7}" y2="${y20}" stroke="${col.navy}" stroke-width="1.4"/>
  <line x1="${xa + 4}" y1="${y30}" x2="${xa + 10}" y2="${y30}" stroke="${col.navy}" stroke-width="1.4"/><line x1="${xa + 4}" y1="${y20}" x2="${xa + 10}" y2="${y20}" stroke="${col.navy}" stroke-width="1.4"/>
  <text x="${xa + 15}" y="${y30 - 7}" fill="${col.navy}" font-weight="800" font-size="10">פער ${f(b10_30 - b10_20)} ₪</text>
  <text x="${X(30) + 3}" y="${Yv(bal(P, .05, 360, 360 - 40)) - 6}" fill="#B96A1C" font-weight="800" font-size="9.5" text-anchor="end">30 שנה</text>
  <text x="${X(20) + 4}" y="${yb - 5}" fill="${col.blue}" font-weight="800" font-size="9.5">20 שנה</text>
  <text x="${xa}" y="${yb + 13}" fill="${col.grey}" text-anchor="middle" font-size="9.5">אחרי 10 שנים</text>
  <text x="${x0}" y="${yb + 13}" fill="${col.grey}" font-size="9.5">0</text>
  <text x="${x1 + 4}" y="${yb + 13}" fill="${col.grey}" font-size="9.5" text-anchor="end">שנים</text>
  <text x="${x0 + 5}" y="${yt - 3}" fill="${col.grey}" font-size="9.5">יתרת חוב</text>
  </svg>`;
}
// chart 3 – interest cost before/after (interest only; principal identical in both)
function chart3() {
  const yb = 66, yt = 28, max = R_before;
  const H = (v) => (yb - yt) * v / max;
  const bw = 54, x1 = 14, x2 = 84;
  const hB = H(R_before), hA = H(R_after), hG = hB - hA;
  return `${svgOpen()}
  <defs><pattern id="hat" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#E3F5F8"/><line x1="0" y1="0" x2="0" y2="5" stroke="${col.teal}" stroke-width="2"/></pattern></defs>
  <line x1="8" y1="${yb}" x2="214" y2="${yb}" stroke="#C9D5E0"/>
  <rect x="${x1}" y="${yb - hB}" width="${bw}" height="${hB}" fill="${col.amber}" rx="2"/>
  <rect x="${x2}" y="${yb - hA}" width="${bw}" height="${hA}" fill="${col.teal}" rx="2"/>
  <rect x="${x2}" y="${yb - hB}" width="${bw}" height="${hG}" fill="url(#hat)" stroke="${col.teal}" stroke-width=".8" stroke-dasharray="2.5 2" rx="2"/>
  <text x="${x1 + bw / 2}" y="${yb - hB / 2 + 3.5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="9">ריבית</text>
  <text x="${x2 + bw / 2}" y="${yb - hA / 2 + 3.5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="9">ריבית</text>
  <text x="${x1 + bw / 2}" y="${yb - hB - 4}" text-anchor="middle" fill="${col.navy}" font-weight="800" font-size="10">${f(R_before)}</text>
  <text x="${x2 + bw / 2}" y="${yb - hB - 4}" text-anchor="middle" fill="${col.tealD}" font-weight="800" font-size="10">${f(R_after)}</text>
  <text x="${x2 + bw + 6}" y="${yb - hB + 7}" fill="${col.navy}" font-weight="800" font-size="9.5">פער מצטבר</text>
  <text x="${x2 + bw + 6}" y="${yb - hB + 19}" fill="${col.tealD}" font-weight="800" font-size="11.5">${f(R_before - R_after)} ₪</text>
  <text x="${x1 + bw / 2}" y="${yb + 12}" text-anchor="middle" fill="${col.navy}" font-size="9" font-weight="700">לפני · 5.5%</text>
  <text x="${x2 + bw / 2}" y="${yb + 12}" text-anchor="middle" fill="${col.tealD}" font-size="9" font-weight="700">אחרי · 4.8%</text>
  </svg>`;
}
// chart 4 – timelines
function chart4() {
  const x0 = 14, x1 = 206, T = 30;
  const X = (y) => x0 + (x1 - x0) * y / T;
  const bar = (y, yrs, c, label, sub) => `<rect x="${x0}" y="${y}" width="${X(yrs) - x0}" height="21" rx="3.5" fill="${c}"/>
   <text x="${x0 + 7}" y="${y + 14}" fill="#fff" font-weight="800" font-size="10.5">${label}</text>
   <text x="${X(yrs) - 6}" y="${y + 14}" fill="#fff" font-weight="700" font-size="9.5" text-anchor="end">${sub}</text>`;
  return `${svgOpen()}
  ${[0, 10, 20, 30].map(t => `<line x1="${X(t)}" y1="8" x2="${X(t)}" y2="66" stroke="#E1E8EF"/><text x="${X(t)}" y="80" text-anchor="${t === 0 ? 'start' : t === 30 ? 'end' : 'middle'}" fill="${col.grey}" font-size="9.5">${t === 30 ? '30 שנים' : t}</text>`).join('')}
  ${bar(10, 30, col.amber, '30 שנה', f(L30.p) + ' ₪ בחודש')}
  ${bar(40, 20, col.blue, '20 שנה', f(L20.p) + ' ₪ בחודש')}
  </svg>`;
}
const charts = [
  { q: 'החזר שעולה או החזר יציב?', svg: chart1(), msg: 'תכננו לפי החיים שלכם, לא רק לפי היום.' },
  { q: 'כמה תישארו חייבים לבנק?', svg: chart2(), msg: `אחרי 10 שנים הפער: <span class="nm">${f(b10_30 - b10_20)} ₪</span>.` },
  { q: 'כמה כסף תשלמו לבנק?', svg: chart3(), msg: 'ריבית, הצמדה ועמלות הן לא אותו דבר.' },
  { q: 'מתי תסיימו לשלם?', svg: chart4(), msg: `חוסך <span class="nm">${f(L30.int - L20.int)} ₪</span> ריבית, אך מעלה את ההחזר.` },
];

/* ───────── page 2 data ───────── */
const secs = [
  ['stamp', 'רישומים ושעבודים', ['שטרי משכנתה ומשכון', 'הערות אזהרה לקונה ולבנק', 'דוחות שעבודים']],
  ['law', 'מסמכים משפטיים', ['ייפוי כוח נוטריוני', 'תיאום מול עורכי דין', 'דרישות הגוף המממן']],
  ['shield', 'שמאות, ביטוחים וערבים', ['תיאום שמאות', 'ביטוח חיים וביטוח מבנה', 'מסמכי ערבים, ככל שנדרש']],
  ['key', 'קבלנים ובנקים קיימים', ['ביטחונות לפי חוק המכר', 'מכתבי כוונות ושוברים', 'סילוק שעבודים קיימים']],
  ['clock', 'תזמון שחרור כספים', ['בחירת מועד המשיכה', 'משיכות בפעימות', 'ריבית ביניים והצמדה']],
  ['flag', 'ניהול עד לביצוע', ['תוקף תנאי המימון', 'טיפול בחסמים והשלמות', 'עמידה בלוחות זמנים']],
];
const faq = [
  ['למה לא להסתפק בליווי חלקי?', 'אפשר בהחלט. אבל אחרי החתימות נותרות משימות רבות, וכל אחת עם מועד: תוקף הריביות והאישורים, אישורים מגורמים חיצוניים, השלמת מסמכים וביצוע בסדר הנכון. בליווי המלא אני מנהל את כל זה עד שחרור הכספים.']
];


/* ───────── appendix: ancillary third-party costs (2026, indicative) ───────── */
const nb = (x) => `<bdi dir="ltr">${x}</bdi>`;
const costGroups = [
  { k: 'a', no: '1', h: 'פותחים את התהליך', sub: 'לפני האישור העקרוני או איתו', rows: [
    ['הפקת צ׳ק בנקאי', 'בנק', `${nb('12–22')} ₪`, 'חיוני לחתימת הסכם מכר'],
    ['מס רכישה', 'רשות המסים', 'לפי מדרגות', 'מומלץ לאמוד מראש עם עו״ד'],
    ['דמי תיווך', 'מתווך', `כ-${nb('2%')}`, 'משווי העסקה + מע״מ, אם נעזרים במתווך'],
    ['שכר טרחת עו״ד', 'עו״ד פרטי', `כ-${nb('0.5%')}`, 'משווי העסקה + מע״מ. לא כלול בתעריפון הבנק'],
    ['רישום בספרי מקרקעין', 'עו״ד הקבלן', `${nb('5,915')} ₪`, `+ מע״מ, או ${nb('0.5%')} אם נמוך יותר. רק ברכישה מקבלן`],
    ['נסח טאבו ומסמכי נכס', 'לשכת רישום / חברה משכנת', `${nb('18–200')} ₪`, `לשכה: ${nb('18')} ₪. חברה משכנת: ${nb('100–200')} ₪`],
  ] },
  { k: 'b', no: '2', h: 'רישומים ומסמכים', sub: 'בתוך 24 יום מהאישור העקרוני, כדי לשמר את הריבית', rows: [
    ['תיק בית משותף', 'משרד המשפטים', `${nb('39')} ₪`, 'כשהנכס רשום בלשכת רישום המקרקעין'],
    ['ייפוי כוח נוטריוני', 'נוטריון', `כ-${nb('197')} ₪`, `+ מע״מ. חתימה נוספת: ${nb('77')} ₪ + מע״מ`],
    ['הערת אזהרה ורישום משכנתא', 'לשכת רישום מקרקעין', `כ-${nb('127–188')} ₪`, `מקוון: ${nb('150')} ₪. נסח מעודכן: ${nb('18')} ₪`],
    ['אישור היעדר חובות', 'עירייה / מועצה מקומית', 'כמה עשרות ₪', 'ארנונה והיטל השבחה. תנאי לרישום שטר'],
    ['רישום משכון', 'רשם המשכונות', `${nb('190–225')} ₪`, `+ אגרת דוח עיון: ${nb('12')} ₪ לכל ת.ז.`],
    ['תצהיר ״דירה יחידה/חליפית״', 'עו״ד', `${nb('300–600')} ₪`, '+ מע״מ. רק במימון מעל 50%. ללא עלות אם העו״ד כבר מלווה את העסקה'],
  ] },
  { k: 'c', no: '2', h: 'שמאי ובנק', sub: 'גם הם בתוך אותם 24 יום', rows: [
    ['הערכת שמאי מקרקעין', 'שמאי מטעם הגוף המממן', `כ-${nb('390–1,200')} ₪`, '+ מע״מ, לנכס עד 4 מש״ח. לעיתים לא נדרש בקבלן עם ערבות חוק מכר'],
    ['פתיחת תיק הלוואה', 'בנק / גוף מממן', `${nb('360')} ₪`, `לדיור, בבנק. הלוואה עסקית: עד ${nb('2%')}`],
    ['הסכמה לרישום שעבוד', 'בנק / גוף מממן', `${nb('150')} ₪`, ''],
    ['תעודת זכאות', 'בנק / גוף מממן', `${nb('60')} ₪`, 'הנפקה מול משרד הבינוי והשיכון'],
    ['פירעון מוקדם', 'בנק / גוף מממן', `${nb('60')} ₪`, 'עמלה תפעולית לכל הלוואה שנפרעת'],
  ], sum: 'הסעיפים הגדולים: מס רכישה, תיווך, עו״ד ועו״ד הקבלן. בשאר, בדרך כלל עשרות עד כאלף ש״ח.' },
];
const costsFn = 'הסכומים משוערים לשנת 2026 ועשויים להשתנות לפי הגוף המממן, סוג הנכס והעסקה. הרשימה מנחה בלבד, וייתכנו עלויות נוספות שיידרשו על ידי גורמים שלישיים. העלויות משולמות ישירות לגורם המטפל, אינן כלולות בשכר הטרחה, ואין בהן מעורבות או קיזוז מצד היועץ.';

/* ───────── HTML ───────── */
const css = `
${fonts}
:root{--blue:#0752A5;--navy:#153A60;--teal:#19AABD;--tealD:#087D90;--ice:#DDF2F5;--bg:#F1F4F7;--ink:#1B2B3C;--mute:#4A5A6B;--line:#DCE4EC;--amber:#E8923A;--in:1.6mm}
@page{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:'Heebo',sans-serif;color:var(--ink);direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:297mm;height:210mm;padding:7.5mm 9mm 6mm;background:var(--bg);position:relative;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}
.page:last-child{page-break-after:auto}
h1,h2,h3,.rb{font-family:'Rubik','Heebo',sans-serif}
.deco{position:absolute;pointer-events:none;z-index:0}
.page>*:not(.deco){position:relative;z-index:1;flex-shrink:0}
.g{display:grid;grid-template-columns:repeat(12,1fr);margin:0 calc(var(--in) * -1);direction:ltr}
.g.rt{direction:rtl}
.g>*{margin:0 var(--in);direction:rtl;min-width:0}
.s3{grid-column:span 3}.s2{grid-column:span 2}.s6{grid-column:span 6}.s7{grid-column:span 7}.s5{grid-column:span 5}.s12{grid-column:span 12}.s4{grid-column:span 4}.s8{grid-column:span 8}
.card{background:#fff;border-radius:3mm;box-shadow:0 .4mm 1.6mm rgba(21,58,96,.10)}

/* appendix */
.ap{margin-top:3mm}
.ap .g{margin-top:0}
.cg{height:142mm;display:flex;flex-direction:column;overflow:hidden}
.cg .th{display:flex;align-items:center;gap:2.6mm;padding:0 4mm;height:16mm;color:#fff;flex:none}
.cg.a .th{background:var(--blue)}.cg.b .th{background:var(--tealD)}.cg.c .th{background:var(--teal)}
.cg .th .no{width:8mm;height:8mm;border-radius:50%;background:#fff;color:var(--navy);font-family:'Rubik';font-weight:800;font-size:12pt;display:grid;place-items:center;flex:none}
.cg .th h3{font-size:12.5pt;font-weight:800;line-height:1.1;font-family:'Rubik'}
.cg .th span{font-size:8pt;opacity:.92;display:block;margin-top:.5mm;line-height:1.2}
.cr{display:flex;align-items:center;gap:2.5mm;padding:0 4mm;height:21mm;border-bottom:.25mm solid #E6EDF3}
.cr:last-child{border-bottom:0}
.cr .cn{flex:1;min-width:0}
.cr .to{display:block;font-size:7.8pt;font-weight:700;color:var(--tealD);line-height:1.15}
.cr .cn b{display:block;font-size:9.6pt;font-weight:800;color:var(--navy);line-height:1.2;margin-top:.3mm}
.cr .nt{display:block;font-size:8pt;color:var(--mute);line-height:1.25;margin-top:.5mm}
.cr .ca{flex:none;width:31mm;text-align:left;font-family:'Rubik';font-weight:800;font-size:10.8pt;color:var(--tealD);line-height:1.15}
.csum{margin:auto 4mm 4mm;background:var(--ice);border-radius:2.4mm;padding:3mm;font-size:8.8pt;font-weight:700;color:var(--navy);line-height:1.35;height:auto}
.crs{flex:1;display:flex;flex-direction:column}
/* header */
.hd{display:flex;align-items:center;gap:6mm;height:17.5mm;position:relative;z-index:2}
.hd .logo{height:14.5mm;display:block}
.hd .eyebrow{font-size:8.8pt;font-weight:700;color:var(--tealD);letter-spacing:.02em}
.hd h1{font-size:25pt;line-height:1.05;font-weight:800;color:var(--navy)}
.hd .sub{font-size:11pt;color:var(--mute);margin-top:.8mm}
.hd .sp{flex:1}
.vat{background:var(--navy);color:#fff;border-radius:2.4mm;padding:2mm 3.4mm;font-size:8.6pt;font-weight:500;line-height:1.3;text-align:center}
.vat.tel{background:var(--teal);color:#fff;margin-left:4mm}.vat.tel b{color:#fff;font-family:'Rubik';font-size:11pt;direction:ltr;display:inline-block}
.vat b{color:#7FE0EE;font-weight:800}
/* price cards */
.pc{height:66.5mm;display:flex;flex-direction:column;overflow:hidden;position:relative}
.pc .top{padding:3.2mm 4mm 0}
.pc .nm{font-size:10.5pt;font-weight:800;font-family:'Rubik';color:var(--navy);display:flex;align-items:center;justify-content:space-between}
.pc .pill{font-size:7.4pt;font-weight:700;border-radius:99px;padding:.5mm 2.4mm;background:var(--ice);color:var(--tealD)}
.pc .pr{display:flex;align-items:baseline;gap:1.6mm;margin-top:.8mm}
.cur{font-size:.62em;margin-inline-end:.1em}
.pc .pr b{font-family:'Rubik';font-size:25pt;font-weight:800;line-height:1;color:var(--blue)}
.pc .pr small{font-size:8pt;color:var(--mute);font-weight:500}
.pc .tl{font-size:9.2pt;font-weight:800;color:var(--tealD);margin-top:1mm}
.pc .who{margin-top:1.2mm;display:inline-block;font-size:7.9pt;font-weight:800;color:var(--navy);background:#E3EDF8;border-radius:99px;padding:.5mm 2.6mm}
.pc.full .who{background:rgba(255,255,255,.22);color:#fff}
.pc ul{list-style:none;padding:1.4mm 4mm 0;flex:1}
.pc li{font-size:8.5pt;line-height:1.26;padding:.32mm 0;display:flex;gap:1.6mm;align-items:flex-start}
.pc li svg{flex:none;margin-top:.5mm;color:var(--teal)}
.pc .cl{margin-top:auto;padding:2mm 4mm;font-size:8.3pt;font-weight:700;line-height:1.28;min-height:11.6mm;background:#EEF3F8;color:var(--navy)}
.pc .cl em{display:block;font-style:normal;font-weight:500;font-size:7.5pt;color:var(--mute);margin-top:.6mm}
.pc.full{background:linear-gradient(160deg,#0F8FA3 0%,#066B7C 100%);box-shadow:0 1.2mm 4mm rgba(8,125,144,.35)}
.pc.full .nm,.pc.full .pr b,.pc.full li{color:#fff}.pc.full .pr small{color:#D5F3F7}.pc.full .tl{color:#CFF4F8}
.pc.full .pill{background:#fff;color:var(--tealD)}.pc.full li svg{color:#BFF1F7}
.pc.full .cl{background:rgba(255,255,255,.17);color:#fff}
.pc.part .pr b{color:var(--blue)}
.guide{height:66.5mm;padding:3.6mm 4mm;display:flex;flex-direction:column}
.guide h3 small{display:inline;margin-inline-start:2mm;font-family:'Heebo';font-size:8pt;font-weight:700;color:var(--tealD)}
.guide h3{font-size:10.5pt;font-weight:800;color:var(--navy)}
.guide .gl{flex:1;display:flex;flex-direction:column;justify-content:space-around;margin-top:1.2mm}
.guide .it{display:flex;gap:2.4mm;align-items:center;font-size:8.6pt;line-height:1.28;font-weight:500}
.guide .it i{flex:none;width:8mm;height:8mm;border-radius:50%;display:grid;place-items:center;font-style:normal}
.guide .bn{list-style:none;margin-top:1.4mm}
.guide .bn li{display:flex;gap:1.6mm;font-size:8.2pt;line-height:1.25;padding:.45mm 0;font-weight:500}
.guide .bn li:before{content:'';flex:none;width:1.5mm;height:1.5mm;border-radius:50%;background:var(--teal);margin-top:1.4mm}
.guide .bn li b{color:var(--tealD);font-weight:800;white-space:nowrap}
.guide .dsc{display:flex;align-items:center;gap:2.2mm;margin-top:1.2mm;font-size:7.9pt;line-height:1.2;font-weight:500}
.guide .dsc b{flex:none;font-family:'Rubik';font-size:11pt;font-weight:800;color:var(--tealD);background:var(--ice);border-radius:2.2mm;padding:1mm 1.4mm;min-width:17mm;text-align:center}
.guide .ex{margin-top:1mm;background:#FFF6EA;border-radius:2.2mm;padding:1.1mm 2.4mm;font-size:7.6pt;line-height:1.25}
.guide .ex b{display:block;color:#A5611A;font-weight:800;font-size:8.6pt}
.guide .av{margin-top:1mm;background:var(--ice);border-radius:2.2mm;padding:.8mm 2.2mm;font-size:7.6pt;line-height:1.25;color:var(--ink)}
.guide .av b{color:var(--tealD);font-weight:800;font-size:8.6pt}
.guide .it b{display:block;font-weight:800;color:var(--navy);font-size:8.8pt}
/* roadmap */
.rm{padding:2.4mm 4mm 2.2mm;position:relative}
.rm .hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2mm}
.rm h3{font-size:10.5pt;font-weight:800;color:var(--navy)}
.lg{display:flex;gap:5mm;font-size:8.2pt;font-weight:500;color:var(--mute)}
.lg span{display:flex;align-items:center;gap:2.2mm}
.rmg{display:grid;grid-template-columns:22mm repeat(7,1fr);direction:rtl;align-items:center}
.st{display:flex;flex-direction:column;align-items:center;text-align:center;font-size:8.3pt;font-weight:700;line-height:1.15;color:var(--navy);padding:0 1mm}
.st{position:relative;align-self:start}
.st:before{content:'';position:absolute;top:1.1mm;left:0;right:0;height:2.6mm;background:var(--blue)}
.st.t:before{background:var(--teal)}
.st.first:before{right:50%;border-radius:0}.st.last:before{left:50%}
.st i{position:relative;z-index:1;font-style:normal;font-family:'Rubik';font-size:7.6pt;font-weight:800;width:4.8mm;height:4.8mm;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;margin-bottom:.8mm;border:.5mm solid #fff;box-shadow:0 0 0 .3mm var(--blue)}
.st.t i{background:var(--teal);box-shadow:0 0 0 .3mm var(--teal)}
.br{margin:.4mm 2mm 0;border:.4mm solid var(--blue);border-top:none;height:1.8mm}
.br.t{border-color:var(--teal)}
.bl{margin:0 2mm 1.2mm;text-align:center;font-size:8.8pt;font-weight:800;color:var(--blue);font-family:'Rubik'}
.bl.t{color:var(--tealD)}
.lane{display:contents}
.ln{font-size:8.4pt;font-weight:800;padding:.3mm 0}
.ln{color:var(--navy)}
.track{display:contents}
.cell{height:4mm;display:grid;place-items:center;position:relative}
.bar{display:none}
.dt{width:4.4mm;height:4.4mm;border-radius:50%;display:grid;place-items:center;position:relative;z-index:1}
.dt.m{background:var(--teal)}
.dt.g{border:.5mm solid #9AA8B6;background:#fff}.dt.g i{width:2mm;height:2mm;border-radius:50%;background:var(--blue)}
.dt.c{border:.5mm dashed #6F8091;background:#fff}
.lg .dt{width:3.8mm;height:3.8mm;justify-content:center}.lg .dt.g i{flex:none;display:block;width:2mm;height:2mm}
/* table */
.tb{padding:0;overflow:hidden}
.tw{margin:0 calc(var(--in) * -1)}
.tgr{display:grid;grid-template-columns:repeat(4,1fr);direction:ltr}
.tgr>div{direction:rtl;display:flex;align-items:center;height:4mm;font-size:8.4pt;font-weight:500;padding:0 calc(var(--in) + 3mm);box-shadow:inset 0 -.2mm 0 #E6EDF3}
.tgr .h{height:6.4mm;font-weight:800;font-family:'Rubik';font-size:8.8pt;color:var(--navy);box-shadow:inset 0 -.35mm 0 var(--line)}
.tgr .c{justify-content:center;padding:0}
.tgr .cf{background:#E6F5F8;background-clip:content-box;padding:0 var(--in);box-shadow:none}
.tgr .h.cf{background:var(--teal);color:#fff;background-clip:content-box}
.tgr .l{box-shadow:none}
.mk{display:grid;place-items:center;width:4.3mm;height:4.3mm;border-radius:50%}
.mk.yes{background:var(--teal)}.mk.no{width:3mm;height:.5mm;background:#6F8091;border-radius:1mm}.mk.gd{border:.5mm solid #9AA8B6;background:#fff}.mk.gd i{width:1.9mm;height:1.9mm;border-radius:50%;background:var(--blue)}
.ben{display:flex;align-items:center;gap:3mm;padding:1.6mm 4mm;height:11.5mm;font-size:8.4pt;line-height:1.28;font-weight:500}
.ben b{display:block;font-weight:800;color:var(--tealD);font-size:8.8pt}
.ben .bi{flex:none;width:7.6mm;height:7.6mm;border-radius:50%;background:var(--ice);color:var(--tealD);display:grid;place-items:center}
.ben.ex{background:#FFF6EA}.ben.ex b{color:#A5611A}.ben.ex .bi{background:#FBE3C3;color:#A5611A}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:7.9pt;color:var(--mute);padding-top:1.4mm;gap:6mm;line-height:1.3}
.foot b{color:var(--navy)}.lgd{display:flex;align-items:center;gap:1.4mm}.lgd .mk{width:3.4mm;height:3.4mm}.lgd .mk.no{height:.5mm;width:3mm}
/* page 2 */
.ch{height:38mm;padding:3mm 3.4mm 2.4mm;display:flex;flex-direction:column}
.ch h3{font-size:10.2pt;font-weight:800;color:var(--navy);line-height:1.15}
.ch .cv{flex:1;display:flex;align-items:center;min-height:0}
.ch .cv svg{display:block;max-height:100%}
.nm{color:var(--tealD);font-weight:800;white-space:nowrap}
.ch .m{font-size:8.2pt;font-weight:700;line-height:1.25;color:var(--navy);min-height:8mm}
.ch .tgl{font-size:7pt;color:var(--mute);font-weight:500;margin-top:.5mm}
.band{background:linear-gradient(100deg,#153A60,#0752A5);color:#fff;border-radius:3mm;padding:2.2mm 6mm;display:flex;align-items:center;justify-content:space-between;gap:6mm;height:14mm;position:relative;overflow:hidden}
.band h2{font-size:16pt;font-weight:800;line-height:1.1}
.band .b1{font-size:9.6pt;font-weight:700;color:#8FE5F0;margin-top:.9mm}
.band .b2{font-size:8.4pt;line-height:1.35;max-width:126mm;color:#E2EEF8}
.sc{height:24.5mm;padding:3.2mm 3.4mm 2mm}
.sc .t{display:flex;align-items:center;gap:2mm;margin-bottom:1.2mm}
.sc .t span{flex:none;width:7.6mm;height:7.6mm;border-radius:2mm;background:var(--ice);color:var(--tealD);display:grid;place-items:center}
.sc h3{font-size:8.8pt;font-weight:800;color:var(--navy);line-height:1.12}
.sc ul{list-style:none}
.sc li{font-size:8.5pt;line-height:1.25;padding:.35mm 0 .35mm 0;display:flex;gap:1.3mm}
.sc li:before{content:'';flex:none;width:1.3mm;height:1.3mm;border-radius:50%;background:var(--teal);margin-top:1.45mm}
.val{height:38.5mm;padding:3mm 5.5mm;background:#fff;display:flex;gap:6mm;align-items:center}
.val .l{flex:1.15}
.val h2{font-size:10pt;font-weight:800;color:var(--navy);line-height:1.2}
.val .big{font-family:'Rubik';font-size:27pt;font-weight:800;line-height:1;color:var(--teal);margin-top:1mm;white-space:nowrap}
.val .bl{font-size:9pt;font-weight:700;color:var(--tealD);margin-top:.8mm}
.val .asm{font-size:8pt;color:var(--mute);margin-top:1.2mm;line-height:1.4}.val .asm svg{display:inline-block;vertical-align:middle}
.val .r{flex:.9;display:flex;flex-direction:column;gap:2.6mm}
.val .gap{background:var(--navy);color:#fff;border-radius:2.4mm;padding:3mm 3.4mm;font-size:9.6pt;font-weight:700;line-height:1.35}
.val .gap b{color:#7FE0EE;font-weight:800;font-size:12pt}
.val .dis{font-size:7.7pt;color:#4A5A6B;line-height:1.3}
.faq{height:38.5mm;padding:3.6mm 5mm;display:flex;flex-direction:column;gap:2.4mm}
.faq h3{font-size:10pt;font-weight:800;color:var(--navy)}
.faq .q{font-size:9.6pt;font-weight:800;color:var(--tealD);line-height:1.2}
.faq .a{font-size:8.8pt;line-height:1.4;color:var(--ink);margin-top:.5mm}
.rb2{height:25mm;padding:2.4mm 4.4mm;display:flex;gap:4mm}
.rb2 h3{font-size:9.6pt;font-weight:800;color:var(--navy);margin-bottom:.8mm}
.rb2 ul{list-style:none}
.rb2 li{font-size:8pt;line-height:1.26;padding:.25mm 3mm .25mm 0;display:block;position:relative}
.rb2 li:before{content:'';position:absolute;right:0;top:1.6mm;width:1.3mm;height:1.3mm;border-radius:50%;background:var(--teal)}
.rb2 li b{color:var(--tealD);font-weight:800}
.rb2.vis{background:#E6F5F8}
.vt1{flex:1}
.hm{flex:none;width:38mm;align-self:center;text-align:center}
.lgm{display:flex;justify-content:center;gap:2mm;font-size:7pt;color:var(--ink);margin-top:.6mm}.lgm span{display:flex;align-items:center;gap:.8mm}.lgm i{display:inline-block;width:1.8mm;height:1.8mm;border-radius:50%}
.hm .il{display:block;font-size:7pt;color:var(--mute)}
.fn{font-size:7.7pt;color:var(--mute);line-height:1.3;margin-top:2.4mm;text-align:center}
.end{background:var(--navy);border-radius:3mm;height:17mm;padding:0 6mm;display:flex;align-items:center;justify-content:space-between;color:#fff;position:relative;overflow:hidden}
.end .ben{display:flex;gap:4mm;white-space:nowrap}
.end .bn{white-space:nowrap;display:flex;align-items:center;gap:1.8mm;font-size:9.4pt;font-weight:800;font-family:'Rubik'}
.end .bn span{width:8.4mm;height:8.4mm;border-radius:50%;background:rgba(25,170,189,.28);color:#7FE0EE;display:grid;place-items:center}
.end .msg{font-size:10.2pt;font-weight:700;line-height:1.3;max-width:100mm;text-align:center}
.end .sig{text-align:left;direction:rtl;line-height:1.28}
.end .sig b{font-family:'Rubik';font-size:10pt;display:block;white-space:nowrap}
.end .sig span{font-size:7.6pt;color:#B9CCE0;display:block}
.end .sig .ph{font-size:13pt;font-weight:800;color:#7FE0EE;direction:ltr;text-align:left;font-family:'Rubik'}
`;

const deco = (side) => `<svg class="deco" style="${side}" width="58mm" height="58mm" viewBox="0 0 100 100" opacity=".7"><path d="M0 0H100A100 100 0 010 100z" fill="#DDF2F5" opacity=".75"/><path d="M0 0H62A62 62 0 010 62z" fill="#19AABD" opacity=".16"/><path d="M0 0H30A30 30 0 010 30z" fill="#0752A5" opacity=".22"/></svg>`;

const card = (t) => `<div class="card pc ${t.k}">
 <div class="top"><div class="nm"><span>${t.name}</span>${t.k === 'full' ? '<span class="pill">מכסה את כל הדרך</span>' : ''}</div>
 <div class="pr"><b>${t.price} <span class="cur">₪</span></b><small>בתוספת מע״מ</small></div><div class="tl">${t.tag}</div><div class="who">${t.who}</div></div>
 <ul>${t.bullets.map(b => `<li>${icon('check', 11, 2.8)}<span>${b}</span></li>`).join('')}</ul>
 <div class="cl">${t.close}${t.note ? `<em>${t.note}</em>` : ''}</div></div>`;

const HEAT = (() => {
  const rows = [[39, 27, 34], [35, 29, 36], [52, 17, 31], [87, 9, 4]];
  const cl = ['#14B8A6', '#7C5CFC', '#2E8FCB'];
  let o = '';
  rows.forEach((r, y) => { let x = 0; r.forEach((v, i) => { const w = v * 0.72; o += `<rect x="${x}" y="${y * 10}" width="${w.toFixed(1)}" height="7.5" rx="2" fill="${cl[i]}"/>`; x += w; }); });
  const lg = [['משתנות', 0], ['קבועות', 1], ['פריים', 2]].map(([t, i], k) => `<span><i style="background:${cl[i]}"></i>${t}</span>`).join('');
  return `<div class="hm"><svg viewBox="0 0 72 38" width="100%">${o}</svg><div class="lgm">${lg}</div></div>`;
})();
const ARW = `<svg viewBox="0 0 16 10" width="11" height="7" fill="none" stroke="#E8923A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="margin:0 1mm"><path d="M15 5H2M6 1L2 5l4 4"/></svg>`;
const html = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>MAKE SENSE – הצעת שירות משכנתה</title><style>${css}</style></head><body>

<!-- ═════════ PAGE 1 ═════════ -->
<section class="page" id="p1">
${deco('left:0;top:0')}
<div class="hd">
  <img class="logo" src="${LOGO}" alt="MAKE SENSE">
  <div><div class="eyebrow">בוחרים את רמת הליווי</div><h1>המשכנתה שלכם. הבחירה שלכם.</h1><div class="sub">אותה מקצועיות. שלוש רמות של ליווי.</div></div>
  <div class="sp"></div>
  <div class="vat" style="margin-left:2mm">כל המחירים<br><b>בתוספת מע״מ</b></div><div class="vat tel">דברו איתי<br><b>052-4415395</b></div>
</div>

<div class="g" style="margin-top:2mm">
  ${tracks.map(t => `<div class="s3">${card(t)}</div>`).join('')}
  <div class="s3"><div class="card guide"><h3>הטבות מוגדרות <small>ההטבות מצטברות</small></h3>
    <ul class="bn">
      <li><b>15%</b> הנחה: מילואימניקים (משרת מילואים פעיל 30 יום ב-12 החודשים האחרונים)</li>
      <li><b>15%</b> הנחה: נכים לצמיתות (ביטוח לאומי ומשהב״ט)</li>
      <li><b>30%</b> הנחה: פתיחת 2 תיקים</li>
      <li><b>1,000 ₪</b> הנחה, כולל מע״מ: חבר מביא חבר / שכן</li></ul>
    <div class="ex"><b>ייתכנו תוספות: לווה או ערב נוסף</b>חברות בע״מ, דירוג אשראי, מספר תיקים, שעבוד בדרגה שנייה, טיפול חוץ בנקאי, טיב הלקוח והנכס</div>
    <div class="av"><b>במתנה:</b> בדיקת מחזור שנתית ללא עלות<br><b>זמינות:</b> קבוצה משותפת, שיחות ומיילים<br>ימים א׳–ה׳, <span dir="ltr">9:00–20:00</span></div></div></div></div>
</div>

<div class="card rm" style="margin-top:2.8mm">
  <div class="hdr"><h3>מפת הדרך: מי אחראי בכל תחנה?</h3>
   <div class="lg"><span>${dot('M', 'full')} טיפול וניהול היועץ</span><span>${dot('G')} הכוונה וליווי טלפוני</span><span>${dot('C')} טיפול עצמאי של הלקוח</span></div></div>
  <div class="rmg"><div></div>${stations.map((s, i) => `<div class="st${i > 4 ? ' t' : ''}${i === 0 ? ' first' : ''}${i === 6 ? ' last' : ''}"><i>${i + 1}</i>${s}</div>`).join('')}
  <div></div><div class="br" style="grid-column:span 5"></div><div class="br t" style="grid-column:span 2"></div>
  <div></div><div class="bl" style="grid-column:span 5">תכנון וניהול המימון</div><div class="bl t" style="grid-column:span 2">ניהול עד קבלת הכסף</div>${roadmap}</div>
</div>

<div class="card tb" style="margin-top:3mm"><div class="tw"><div class="tgr">
    <div class="h c cf">ליווי מלא</div><div class="h c">ליווי חלקי</div><div class="h c">ייעוץ מרחוק</div><div class="h">משימות ושירותים</div>
    ${rows.map((r, i) => { const L = i === rows.length - 1 ? ' l' : ''; return `<div class="c cf">${mark(r[1])}</div><div class="c">${mark(r[2])}</div><div class="c">${mark(r[3])}</div><div class="t${L}">${r[0]}</div>`; }).join('')}
  </div></div></div>

<div class="foot"><div class="lgd"><span class="mk yes">${icon('check', 10, 3.2, '#fff')}</span> היועץ מטפל &nbsp; <span class="mk gd"><i></i></span> היועץ מכוון ומדריך, הלקוח מבצע &nbsp; <span class="mk no"></span> באחריות הלקוח</div></div>
</section>

<!-- ═════════ PAGE 2 ═════════ -->
<section class="page" id="p2">
${deco('left:0;top:0')}
<div class="hd">
  <img class="logo" src="${LOGO}" alt="MAKE SENSE">
  <div><div class="eyebrow">על מה אתם בעצם משלמים?</div><h1>איזו משכנתה הייתם מעדיפים?</h1><div class="sub">אותו סכום הלוואה. החלטות שונות. תוצאות שונות.</div></div>
</div>

<div class="g rt" style="margin-top:1.6mm">
  ${charts.map(c => `<div class="s3"><div class="card ch"><h3>${c.q}</h3><div class="cv">${c.svg}</div><div class="m">${c.msg}</div></div></div>`).join('')}
</div>

<div class="band" style="margin-top:2.8mm">
  <div><h2>חתמתם בבנק? המשכנתה עדיין לא הסתיימה.</h2><div class="b1">אישור משכנתה אינו קבלת משכנתה. חתימה בבנק אינה שחרור הכסף.</div></div>
</div>

<div class="g rt" style="margin-top:2.8mm">
  <div class="s6"><div class="card rb2"><h3>ריבית דיור או כל מטרה?</h3><ul>
    <li><b>ריבית דיור:</b> משכנתה לדירת מגורים, בדרך כלל זולה יותר.</li>
    <li><b>ריבית כל מטרה:</b> מימון כנגד נכס לכל צורך אחר, בדרך כלל יקרה יותר.</li>
    <li><b>מה אפשר?</b> במקרים מסוימים אפשר לתמחר גם צורך של כל מטרה בריביות דיור. אביא לכם הצעה כזו, כשהדבר אפשרי ובכפוף לאישור הגוף המממן.</li></ul></div></div>
  <div class="s6"><div class="card rb2 vis"><div class="vt1"><h3>מה אני רואה שאתם לא?</h3><ul>
    <li>תמונת מצב של אישורים וריביות בכל הבנקים</li>
    <li>מצב העוגנים בכל בנק: איפה הריבית ירדה ואיפה עלתה</li>
    <li>תמהילי הבנקים מול השוק (איור להמחשה)</li>
    <li>תחזיות ולוחות פרסום לתזמון נכון (אינן הבטחה)</li></ul></div>${HEAT}</div></div>
</div>

<div class="g rt" style="margin-top:2.8mm">
  ${secs.map(s => `<div class="s2"><div class="card sc"><div class="t"><span>${icon(s[0], 18)}</span><h3>${s[1]}</h3></div><ul>${s[2].map(x => `<li>${x}</li>`).join('')}</ul></div></div>`).join('')}
</div>

<div class="g rt" style="margin-top:2.8mm">
  <div class="s8"><div class="card val">
    <div class="l"><h2>לפעמים יומיים לכאן או לכאן יכולים להיות שווים עשרות אלפי שקלים בריבית, ושעות של טלפונים ועבודה.</h2>
      <div class="big">${f(SAVE)} <span class="cur">₪</span></div><div class="bl">חיסכון מצטבר בריבית, בהמחשה</div>
      <div class="asm">${f(P)} ₪ · 25 שנה<br>ריבית משתנה (לא קבועה): 5% ${ARW} 4.8%<br>ההחזר החודשי נמוך ב-${f(A_pmt - B_pmt)} ₪</div></div>
    <div class="r"><div class="gap">הפער בין ליווי חלקי לליווי מלא:<br><b>2,000 ₪ בלבד</b>, בתוספת מע״מ.</div></div>
  </div></div>
  <div class="s4"><div class="card faq"><h3>שאלות נפוצות</h3>${faq.map(([q, a]) => `<div><div class="q">${q}</div><div class="a">${a}</div></div>`).join('')}</div></div>
</div>

<div class="fn">הגרפים והמספרים הם המחשה בלבד ואינם התחייבות לתוצאה. גרף העלויות: ריבית בלבד על 1,000,000 ₪, ללא הצמדה ועמלות. ההמחשה הכלכלית מניחה שהפחתת הריבית חלה על כל ההלוואה ושהריבית המשתנה לא משתנה; שינוי מועד משיכה אינו מבטיח שיפור בריבית ועלול גם להרע את התנאים. הליווי הוא ניהול, תיאום ובקרה מול עורכי דין, שמאים, נוטריונים וסוכני ביטוח, ואינו מחליף אותם; עלויותיהם משולמות להם בנפרד.</div>
<div class="end" style="margin-top:2.4mm">
  <div class="ben"><div class="bn"><span>${icon('coin', 19)}</span>חיסכון כספי</div><div class="bn"><span>${icon('calm', 19)}</span>שקט נפשי</div><div class="bn"><span>${icon('shield', 19)}</span>ביטחון כלכלי</div></div>
  <div class="msg">אתם בוחרים את רמת הליווי. אני דואג שתבינו את המשמעות הכלכלית של ההחלטות שלכם.</div>
  <div class="sig"><b>מוכנים להתחיל? איתכם לכל הדרך, שיראל.</b><span>MAKE SENSE · יועץ משכנתאות, נדל״ן ומימון</span><div class="ph">052-4415395</div></div>
</div>
</section>

<!-- ═════════ APPENDIX ═════════ -->
<section class="page" id="p3">
${deco('left:0;top:0')}
<div class="hd">
  <img class="logo" src="${LOGO}" alt="MAKE SENSE">
  <div><div class="eyebrow">נספח · עלויות נלוות</div><h1>מה עוד משלמים בדרך? העלויות מא׳ עד ת׳</h1><div class="sub">תשלומים לגורמים חיצוניים, מהצ׳ק הראשון ועד רישום השעבוד.</div></div>
</div>
<div class="ap">
<div class="g">
  ${costGroups.slice().reverse().map(gp => `<div class="s4"><div class="card cg ${gp.k}"><div class="th"><div class="no">${gp.no}</div><div><h3>${gp.h}</h3><span>${gp.sub}</span></div></div><div class="crs">${gp.rows.map(r => `<div class="cr"><div class="cn"><span class="to">${r[1]}</span><b>${r[0]}</b>${r[3] ? `<span class="nt">${r[3]}</span>` : ''}</div><div class="ca">${r[2]}</div></div>`).join('')}${gp.sum ? `<div class="csum">${gp.sum}</div>` : ''}</div></div></div>`).join('')}
</div>
</div>
<div class="fn">${costsFn}</div>
<div class="end" style="margin-top:2.4mm"><div class="msg" style="max-width:150mm;text-align:right">שאלות על העלויות? אני כאן כדי שתדעו מראש כמה, למי ומתי, בלי הפתעות בדרך.</div><div class="sig"><b>איתכם לכל הדרך, שיראל.</b><span>MAKE SENSE · יועץ משכנתאות, נדל״ן ומימון</span><div class="ph">052-4415395</div></div></div>
</section>
</body></html>`;

fs.writeFileSync(path.join(__dir, 'source.html'), html);

const browser = await chromium.launch();
const pg = await browser.newPage();
await pg.setContent(html, { waitUntil: 'load' });
await pg.evaluate(() => document.fonts.ready);
// overflow guard
const issues = await pg.evaluate(() => {
  const out = [];
  document.querySelectorAll('.page').forEach(p => {
    const pr = p.getBoundingClientRect();
    p.querySelectorAll('*').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > pr.right + 1 || r.left < pr.left - 1 || r.bottom > pr.bottom + 1)) out.push([p.id, el.className?.baseVal ?? el.className, el.tagName, Math.round(r.bottom - pr.bottom), Math.round(r.right - pr.right)]);
    });
    p.querySelectorAll('.card,.band,.end').forEach(el => { if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.push([p.id, 'clip', el.className, el.scrollHeight - el.clientHeight]); });
  });
  return out;
});
console.log('layout issues:', JSON.stringify(issues));
const pdfPath = path.join(__dir, 'MAKE_SENSE_Mortgage_Service_Proposal_Desktop.pdf');
await pg.pdf({ path: pdfPath, width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });

/* ───────── MOBILE VERSION (single narrow page, portrait, ≥14px text) ───────── */
const mcss = `
${fonts}
:root{--blue:#0752A5;--navy:#153A60;--teal:#19AABD;--tealD:#087D90;--ice:#DDF2F5;--bg:#F1F4F7;--ink:#1B2B3C;--mute:#4A5A6B;--line:#DCE4EC;--amber:#E8923A}
@page{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{width:420px;background:var(--bg);font-family:'Heebo',sans-serif;color:var(--ink);direction:rtl;padding:16px 14px 20px;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:15px;line-height:1.4}
h1,h2,h3,.rb{font-family:'Rubik','Heebo',sans-serif}
.m-hd{display:flex;align-items:center;justify-content:space-between;gap:10px}
.m-hd img{height:46px}
.m-call{background:var(--teal);color:#fff;border-radius:12px;padding:8px 12px;font-weight:800;font-size:15px;text-align:center;line-height:1.2}
.m-call b{display:block;font-family:'Rubik';font-size:17px;direction:ltr}
.m-eyebrow{color:var(--blue);font-weight:700;font-size:14px;margin-top:14px}
h1{font-size:25px;line-height:1.15;color:var(--navy);font-weight:800;margin-top:2px}
.m-sub{color:var(--mute);font-size:15px;margin-top:4px}
.m-chip{display:inline-block;background:var(--navy);color:#fff;border-radius:10px;padding:5px 12px;font-weight:700;font-size:14px;margin-top:10px}
.mc{background:#fff;border-radius:16px;box-shadow:0 1px 5px rgba(21,58,96,.12);padding:16px;margin-top:12px;position:relative}
.mc.full{background:linear-gradient(160deg,#0F8FA3,#066B7C);color:#fff}
.mc h2{font-size:20px;font-weight:800;color:var(--navy)}
.mc.full h2{color:#fff}
.pr{display:flex;align-items:baseline;gap:8px;margin-top:2px}
.pr .n{font-family:'Rubik';font-weight:800;font-size:42px;line-height:1;color:var(--blue);direction:ltr}
.mc.full .pr .n{color:#fff}
.pr .n i{font-style:normal;font-size:.62em;margin-inline-start:4px}
.pr .v{font-size:14px;color:var(--mute)}
.mc.full .pr .v{color:#D6F1F5}
.tag{font-weight:800;color:var(--tealD);margin-top:6px;font-size:16px}
.mc.full .tag{color:#fff}
.who{display:inline-block;background:var(--ice);color:var(--navy);border-radius:9px;padding:4px 10px;font-weight:700;font-size:14px;margin-top:8px}
.mc.full .who{background:rgba(255,255,255,.2);color:#fff}
.mc ul{list-style:none;margin-top:10px}
.mc li{padding:3px 0 3px 0;font-size:15px;display:flex;gap:8px;align-items:flex-start}
.mc li:before{content:'';flex:none;width:8px;height:8px;border-radius:50%;background:var(--teal);margin-top:7px}
.mc.full li:before{background:#fff}
.cl{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-weight:800;color:var(--navy);font-size:15px}
.mc.full .cl{border-color:rgba(255,255,255,.35);color:#fff}
.nt{font-size:13px;color:var(--mute);margin-top:4px}
.badge{position:absolute;top:14px;left:14px;background:#fff;color:var(--tealD);border-radius:8px;padding:2px 9px;font-size:12px;font-weight:800}
.ex{background:#FFF6EA;border-radius:10px;padding:9px 11px;font-size:14px;margin-top:10px}.ex b{display:block;color:#A5611A;font-size:15px}
.av{background:var(--ice);border-radius:10px;padding:9px 11px;font-size:14px;margin-top:8px}.av b{color:var(--tealD)}
.m-sec{font-family:'Rubik';font-size:22px;font-weight:800;color:var(--navy);margin-top:22px}
.mrow{display:grid;grid-template-columns:44px 44px 44px 1fr;direction:ltr;align-items:center;border-bottom:1px solid #E6EDF3;min-height:38px}
.mrow>*{direction:rtl}
.mrow .t{padding:6px 8px 6px 0;font-size:14px;font-weight:500;line-height:1.25}
.mrow.h{border-bottom:2px solid var(--line);min-height:40px}.mrow.h>div{font-family:'Rubik';font-weight:800;color:var(--navy);font-size:12px;text-align:center;line-height:1.1}.mrow.h .t{text-align:right;font-size:14px}
.mrow .c{display:grid;place-items:center}
.mk{width:22px;height:22px;border-radius:50%;display:grid;place-items:center}.mk.yes{background:var(--teal)}.mk.no{border:2px dashed #9AA8B6;background:transparent;width:20px;height:20px}.mk.gd{border:2px solid #9AA8B6;background:#fff}.mk.gd i{width:10px;height:10px;border-radius:50%;background:var(--blue)}
.mrow .cf{background:#E6F5F8;align-self:stretch}
.mrow.h .cf{background:var(--teal);color:#fff;display:grid;place-items:center}
.dt{width:22px;height:22px;border-radius:50%;display:grid;place-items:center}.dt.m{background:var(--teal)}.dt.g{border:2px solid #9AA8B6;background:#fff}.dt.g i{width:10px;height:10px;border-radius:50%;background:var(--blue)}.dt.c{border:2px dashed #9AA8B6}
.num{width:24px;height:24px;border-radius:50%;background:var(--blue);color:#fff;font-weight:800;display:grid;place-items:center;font-size:13px;font-family:'Rubik'}
.num.b2{background:var(--tealD)}
.mleg{font-size:13px;color:var(--mute);margin-top:8px;display:flex;gap:14px;flex-wrap:wrap;align-items:center}
.mleg span{display:inline-flex;align-items:center;gap:6px}
.chm h3{font-size:18px;color:var(--navy);font-weight:800}
.chm .cv{margin-top:8px}.chm .m{font-weight:700;color:var(--navy);margin-top:6px;font-size:15px}
.nm{color:var(--tealD);font-weight:800}
.bandm{background:linear-gradient(160deg,#153A60,#0752A5);color:#fff;border-radius:16px;padding:18px 16px;margin-top:22px}
.bandm h2{font-size:24px;font-weight:800;line-height:1.2}.bandm p{margin-top:6px;font-size:15px;color:#DDEBF7}
.mc .st{display:flex;align-items:center;gap:10px}.mc .st span{width:36px;height:36px;border-radius:10px;background:var(--ice);color:var(--tealD);display:grid;place-items:center;flex:none}
.mc .st h3{font-size:17px;font-weight:800;color:var(--navy)}
.big{font-family:'Rubik';font-weight:800;font-size:46px;color:var(--teal);line-height:1;direction:ltr;text-align:right}
.big .cur{font-size:.6em}
.gapm{background:var(--navy);color:#fff;border-radius:12px;padding:12px;margin-top:12px;font-size:15px;line-height:1.4}.gapm b{font-size:20px;font-family:'Rubik'}
.fq .q{font-weight:800;color:var(--navy);font-size:16px}.fq .a{font-size:15px;margin-top:4px}
.fnm{font-size:12.5px;color:var(--mute);margin-top:14px;line-height:1.45}
.endm{background:#fff;border-radius:16px;box-shadow:0 1px 5px rgba(21,58,96,.12);padding:16px;margin-top:16px;text-align:center}
.bens{display:flex;justify-content:space-around;gap:6px}.bens div{font-weight:800;color:var(--navy);font-size:14px;display:flex;flex-direction:column;align-items:center;gap:6px}.bens span{width:44px;height:44px;border-radius:50%;background:var(--ice);color:var(--tealD);display:grid;place-items:center}
.msgm{margin-top:12px;font-weight:700;color:var(--navy);font-size:16px}
.sigm{margin-top:12px;font-size:14px;color:var(--mute)}.sigm b{display:block;color:var(--navy);font-size:16px}
.phm{display:block;margin-top:12px;background:var(--teal);color:#fff;border-radius:14px;padding:12px;font-family:'Rubik';font-weight:800;font-size:26px;direction:ltr;text-decoration:none}
.hm{max-width:230px;margin-top:10px}.hm .lgm{display:flex;gap:10px;font-size:12px;margin-top:4px}.hm .lgm i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:4px}
.vis ul{margin-top:8px}
.cgm{background:#fff;border-radius:16px;box-shadow:0 1px 5px rgba(21,58,96,.12);margin-top:12px;overflow:hidden}
.cgm .th{display:flex;align-items:center;gap:10px;padding:12px 14px;color:#fff}
.cgm.a .th{background:#0752A5}.cgm.b .th{background:#087D90}.cgm.c .th{background:#19AABD}
.cgm .no{width:30px;height:30px;border-radius:50%;background:#fff;color:#153A60;font-family:'Rubik';font-weight:800;display:grid;place-items:center;flex:none}
.cgm h3{font-family:'Rubik';font-size:18px;font-weight:800;line-height:1.1}.cgm .th span{font-size:13px;opacity:.92;display:block;margin-top:2px}
.cgm .cr{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #E6EDF3}.cgm .cr:last-child{border-bottom:0}
.cgm .cn{flex:1}.cgm .to{display:block;font-size:12.5px;font-weight:700;color:#087D90}.cgm .cn b{display:block;font-size:15.5px;color:#153A60;line-height:1.2}.cgm .nt{display:block;font-size:13px;color:#4A5A6B;line-height:1.3;margin-top:2px}
.cgm .ca{flex:none;width:112px;white-space:nowrap;text-align:left;font-family:'Rubik';font-weight:800;font-size:15px;color:#087D90;line-height:1.15}
.cgm .csum{margin:4px 14px 14px;background:#DDF2F5;border-radius:10px;padding:10px;font-weight:700;color:#153A60;font-size:14px}
`;
const mcard = (t) => `<div class="mc ${t.k}">${t.k === 'full' ? '<div class="badge">מכסה את כל הדרך</div>' : ''}
  <h2>${t.name}</h2><div class="pr"><div class="n">${t.price}<i>₪</i></div><div class="v">בתוספת מע״מ</div></div>
  <div class="tag">${t.tag}</div><div class="who">${t.who}</div>
  <ul>${t.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
  <div class="cl">${t.close}</div>${t.note ? `<div class="nt">${t.note}</div>` : ''}</div>`;
const mrows = rows.map(r => `<div class="mrow"><div class="c cf">${mark(r[1])}</div><div class="c">${mark(r[2])}</div><div class="c">${mark(r[3])}</div><div class="t">${r[0]}</div></div>`).join('');
const mroad = stations.map((st, i) => `<div class="mrow"><div class="c cf">${dot(lanes[0].s[i], 'full')}</div><div class="c">${dot(lanes[1].s[i], 'part')}</div><div class="c">${dot(lanes[2].s[i], 'rem')}</div><div class="t" style="display:flex;gap:8px;align-items:center"><span class="num ${i > 3 ? 'b2' : ''}">${i + 1}</span>${st}</div></div>`).join('');
const mobile = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=420"><title>MAKE SENSE – הצעת שירות (גרסת טלפון)</title><style>${mcss}</style></head><body>
<div class="m-hd"><img src="${LOGO}" alt="MAKE SENSE"><div class="m-call">דברו איתי<b>052-4415395</b></div></div>
<div class="m-eyebrow">בוחרים את רמת הליווי</div>
<h1>המשכנתה שלכם. הבחירה שלכם.</h1>
<div class="m-sub">אותה מקצועיות. שלוש רמות של ליווי.</div>
<div class="m-chip">כל המחירים בתוספת מע״מ</div>
${mcard(tracks[0])}${mcard(tracks[1])}${mcard(tracks[2])}
<div class="mc"><h2>הטבות מוגדרות <span style="font-size:14px;color:var(--tealD)">· ההטבות מצטברות</span></h2>
  <ul><li><span><b style="color:var(--tealD)">15%</b> הנחה: מילואימניקים (משרת מילואים פעיל 30 יום ב-12 החודשים האחרונים)</span></li>
  <li><span><b style="color:var(--tealD)">15%</b> הנחה: נכים לצמיתות (ביטוח לאומי ומשהב״ט)</span></li>
  <li><span><b style="color:var(--tealD)">30%</b> הנחה: פתיחת 2 תיקים</span></li>
  <li><span><b style="color:var(--tealD)">1,000 ₪</b> הנחה, כולל מע״מ: חבר מביא חבר / שכן</span></li></ul>
  <div class="ex"><b>ייתכנו תוספות: לווה או ערב נוסף</b>חברות בע״מ, דירוג אשראי, מספר תיקים, שעבוד בדרגה שנייה, טיפול חוץ בנקאי, טיב הלקוח והנכס</div>
  <div class="av"><b>במתנה:</b> בדיקת מחזור שנתית ללא עלות<br><b>זמינות:</b> קבוצה משותפת, שיחות ומיילים<br>ימים א׳–ה׳, <span dir="ltr">9:00–20:00</span></div></div>
<div class="m-sec">מי אחראי על מה?</div>
<div class="mc" style="padding:8px 12px 12px"><div class="mrow h"><div class="cf">מלא</div><div>חלקי</div><div>מרחוק</div><div class="t">משימות ושירותים</div></div>${mrows}
 <div class="mleg"><span><span class="mk yes" style="width:18px;height:18px">${icon('check', 10, 3, '#fff')}</span> היועץ מטפל</span><span><span class="mk gd" style="width:18px;height:18px"><i style="width:8px;height:8px"></i></span> מכוון ומדריך</span><span><span class="mk no" style="width:18px;height:18px"></span> הלקוח</span></div></div>
<div class="m-sec">מפת הדרך</div>
<div class="mc" style="padding:8px 12px 12px"><div class="mrow h"><div class="cf">מלא</div><div>חלקי</div><div>מרחוק</div><div class="t">שבע תחנות</div></div>${mroad}
 <div class="mleg"><span><span class="dt m full" style="width:18px;height:18px">${icon('check', 10, 3.2, '#fff')}</span> טיפול וניהול היועץ</span><span><span class="dt g" style="width:18px;height:18px"><i style="width:8px;height:8px"></i></span> הכוונה וליווי</span><span><span class="dt c" style="width:18px;height:18px"></span> טיפול עצמאי</span></div></div>

<div class="m-sec">איזו משכנתה הייתם מעדיפים?</div>
<div class="m-sub">אותו סכום הלוואה. החלטות שונות. תוצאות שונות.</div>
${charts.map(c => `<div class="mc chm"><h3>${c.q}</h3><div class="cv">${c.svg}</div><div class="m">${c.msg}</div></div>`).join('')}

<div class="bandm"><h2>חתמתם בבנק? המשכנתה עדיין לא הסתיימה.</h2><p>אישור משכנתה אינו קבלת משכנתה. חתימה בבנק אינה שחרור הכסף.</p></div>
${secs.map(s => `<div class="mc"><div class="st"><span>${icon(s[0], 22)}</span><h3>${s[1]}</h3></div><ul>${s[2].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
<div class="mc"><h2>ריבית דיור או כל מטרה?</h2><ul>
 <li><span><b>ריבית דיור:</b> משכנתה לדירת מגורים, בדרך כלל זולה יותר.</span></li>
 <li><span><b>ריבית כל מטרה:</b> מימון כנגד נכס לכל צורך אחר, בדרך כלל יקרה יותר.</span></li>
 <li><span><b>מה אפשר?</b> במקרים מסוימים אפשר לתמחר גם צורך של כל מטרה בריביות דיור. אביא לכם הצעה כזו, כשהדבר אפשרי ובכפוף לאישור הגוף המממן.</span></li></ul></div>
<div class="mc vis"><h2>מה אני רואה שאתם לא?</h2><ul>
 <li>תמונת מצב של אישורים וריביות בכל הבנקים</li><li>מצב העוגנים בכל בנק: איפה הריבית ירדה ואיפה עלתה</li><li>תמהילי הבנקים מול השוק (איור להמחשה)</li><li>תחזיות ולוחות פרסום לתזמון נכון (אינן הבטחה)</li></ul>${HEAT}</div>

<div class="mc"><h2>לפעמים יומיים לכאן או לכאן יכולים להיות שווים עשרות אלפי שקלים בריבית, ושעות של טלפונים ועבודה.</h2>
 <div class="big" style="margin-top:12px">${f(SAVE)} <span class="cur">₪</span></div><div class="nt">חיסכון מצטבר בריבית, בהמחשה</div>
 <div class="nt" style="font-size:14px;color:var(--ink);margin-top:6px">${f(P)} ₪ · 25 שנה · ריבית משתנה (לא קבועה): מ-5% ל-4.8% · ההחזר החודשי נמוך ב-${f(A_pmt - B_pmt)} ₪</div>
 <div class="gapm">הפער בין ליווי חלקי לליווי מלא:<br><b>2,000 ₪ בלבד</b>, בתוספת מע״מ.</div></div>
<div class="mc fq"><h2>שאלות נפוצות</h2>${faq.map(([q, a]) => `<div style="margin-top:8px"><div class="q">${q}</div><div class="a">${a}</div></div>`).join('')}</div>
<div class="m-sec">מה עוד משלמים בדרך?</div>
<div class="m-sub">העלויות הנלוות מא׳ עד ת׳, תשלומים לגורמים חיצוניים.</div>
${costGroups.map(gp => `<div class="cgm ${gp.k}"><div class="th"><div class="no">${gp.no}</div><div><h3>${gp.h}</h3><span>${gp.sub}</span></div></div>${gp.rows.map(r => `<div class="cr"><div class="cn"><span class="to">${r[1]}</span><b>${r[0]}</b>${r[3] ? `<span class="nt">${r[3]}</span>` : ''}</div><div class="ca">${r[2]}</div></div>`).join('')}${gp.sum ? `<div class="csum">${gp.sum}</div>` : ''}</div>`).join('')}
<div class="fnm">${costsFn}</div>
<div class="fnm">הגרפים והמספרים הם המחשה בלבד ואינם התחייבות לתוצאה. גרף העלויות: ריבית בלבד על 1,000,000 ₪, ללא הצמדה ועמלות. ההמחשה הכלכלית מניחה שהפחתת הריבית חלה על כל ההלוואה ושהריבית המשתנה לא משתנה; שינוי מועד משיכה אינו מבטיח שיפור בריבית ועלול גם להרע את התנאים. הליווי הוא ניהול, תיאום ובקרה מול בעלי המקצוע, ואינו מחליף עורך דין, שמאי, נוטריון או סוכן ביטוח; עלויותיהם משולמות להם בנפרד.</div>
<div class="endm"><div class="bens"><div><span>${icon('coin', 24)}</span>חיסכון כספי</div><div><span>${icon('calm', 24)}</span>שקט נפשי</div><div><span>${icon('shield', 24)}</span>ביטחון כלכלי</div></div>
 <div class="msgm">אתם בוחרים את רמת הליווי. אני דואג שתבינו את המשמעות הכלכלית של ההחלטות שלכם.</div>
 <div class="sigm"><b>מוכנים להתחיל? איתכם לכל הדרך, שיראל.</b>MAKE SENSE · יועץ משכנתאות, נדל״ן ומימון</div>
 <a class="phm" href="tel:0524415395">052-4415395</a></div>
</body></html>`;
fs.writeFileSync(path.join(__dir, 'source_mobile.html'), mobile);
const mp = await browser.newPage({ viewport: { width: 420, height: 900 } });
await mp.setContent(mobile, { waitUntil: 'load' });
await mp.evaluate(() => document.fonts.ready);
const mh = await mp.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
await mp.pdf({ path: path.join(__dir, 'MAKE_SENSE_Mortgage_Service_Proposal_Mobile.pdf'), width: '420px', height: mh + 'px', printBackground: true });
await mp.screenshot({ path: path.join(__dir, 'preview_mobile.png'), fullPage: true });
console.log('mobile height', mh);

/* ───────── CHOOSER PAGE (page 1 of the combined PDF) + merge with internal links ───────── */
const phoneIc = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/></svg>';
const deskIc = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
const chooser = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{width:420px;height:760px;background:var(--bg,#F1F4F7);font-family:'Heebo',sans-serif;color:#1B2B3C;direction:rtl;padding:26px 20px;display:flex;flex-direction:column;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#F1F4F7}
h1,.rb{font-family:'Rubik','Heebo',sans-serif}
img{height:54px;align-self:flex-start}
.eb{color:#0752A5;font-weight:700;font-size:15px;margin-top:34px}
h1{font-size:26px;line-height:1.15;color:#153A60;font-weight:800;margin-top:4px;white-space:nowrap}
.sub{color:#4A5A6B;font-size:16px;margin-top:6px}
.prices{display:flex;gap:8px;margin-top:22px}
.prices div{flex:1;background:#fff;border-radius:12px;padding:10px 6px;text-align:center;box-shadow:0 1px 4px rgba(21,58,96,.12)}
.prices b{display:block;font-family:'Rubik';font-weight:800;font-size:21px;color:#0752A5;direction:ltr}
.prices span{font-size:13px;color:#4A5A6B;font-weight:500}
.prices div.f b{color:#087D90}
.vat{font-size:13px;color:#4A5A6B;margin-top:6px}
.q{font-family:'Rubik';font-weight:800;font-size:21px;color:#153A60;margin-top:26px}
.btn{display:flex;align-items:center;gap:14px;border-radius:18px;padding:16px 18px;margin-top:12px;text-decoration:none}
.btn.a{background:linear-gradient(160deg,#19AABD,#087D90);color:#fff}
.btn.b{background:#fff;color:#153A60;border:2px solid #0752A5}
.btn .ic{flex:none;width:52px;height:52px;border-radius:14px;display:grid;place-items:center}
.btn.a .ic{background:rgba(255,255,255,.2)}.btn.b .ic{background:#DDF2F5;color:#0752A5}
.btn b{display:block;font-family:'Rubik';font-weight:800;font-size:21px;line-height:1.15}
.btn span{font-size:14px;opacity:.9}
.ph{margin-top:auto;text-align:center;font-size:14px;color:#4A5A6B}.ph b{display:block;font-family:'Rubik';font-size:24px;color:#153A60;direction:ltr}
</style></head><body>
<img src="${LOGO}" alt="MAKE SENSE">
<div class="eb">הצעת שירות · משכנתאות ומימון</div>
<h1>המשכנתה שלכם. הבחירה שלכם.</h1>
<div class="sub">אותה מקצועיות. שלוש רמות של ליווי.</div>
<div class="prices"><div class="f"><b>8,500 ₪</b><span>ליווי מלא</span></div><div><b>6,500 ₪</b><span>ליווי חלקי</span></div><div><b>4,000 ₪</b><span>ייעוץ מרחוק</span></div></div>
<div class="vat">כל המחירים בתוספת מע״מ</div>
<div class="q">איך נוח לכם לצפות?</div>
<a class="btn a" id="btnMobile"><div class="ic">${phoneIc}</div><div><b>צפייה בטלפון</b><span>עמוד 2 · גלילה אחת, טקסט גדול</span></div></a>
<a class="btn b" id="btnDesk"><div class="ic">${deskIc}</div><div><b>צפייה במחשב</b><span>עמודים <span dir="ltr">3–5</span> · מסמך A4 לרוחב</span></div></a>
<div class="ph">דברו איתי<b>052-4415395</b></div>
</body></html>`;
const cp = await browser.newPage({ viewport: { width: 420, height: 760 } });
await cp.setContent(chooser, { waitUntil: 'load' });
await cp.evaluate(() => document.fonts.ready);
const btn = await cp.evaluate(() => Object.fromEntries(['btnMobile', 'btnDesk'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [id, [r.left, r.top, r.right, r.bottom]]; })));
await cp.pdf({ path: path.join(__dir, '_chooser.pdf'), width: '420px', height: '760px', printBackground: true });
await cp.screenshot({ path: path.join(__dir, 'preview_chooser.png') });
fs.writeFileSync(path.join(__dir, '_btn.json'), JSON.stringify(btn));

await browser.close();
const { execFileSync } = await import('child_process');
execFileSync('python3', [path.join(__dir, 'merge.py')], { stdio: 'inherit' });
console.log('pdf written');
