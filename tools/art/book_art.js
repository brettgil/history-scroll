// Draws 12 original, text-free book illustrations as SVG and saves them as JPGs (900x1600).
const { chromium } = require('playwright');
const W = 900, H = 1600;
const P = { // palettes per book: bg top, bg bottom, main, accent, soft
  'atomic-habits': ['#2a1608', '#0d0704', '#f28c38', '#ffd27a', '#7a3d14'],
  'deep-work': ['#08243a', '#02070d', '#3fb6c9', '#bfefff', '#12506a'],
  'psychology-of-money': ['#0f2a1c', '#040b07', '#5bbf7a', '#e8c25a', '#1f5a3a'],
};
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
const M = {
  'atomic-habits/one-percent': ([, , m, a, s]) => { let o = ''; const n = 34;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 110 + t * 680, y = 1080 - (Math.pow(1.11, i) - 1) / (Math.pow(1.11, n - 1) - 1) * 820, r = 6 + t * 26;
      o += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i > n - 6 ? a : m}" opacity="${0.35 + t * 0.65}"/>`; }
    for (let i = 0; i < n; i++) { const t = i / (n - 1); o += `<circle cx="${110 + t * 680}" cy="${1120 + t * 30}" r="5" fill="${s}"/>`; }
    return o; },
  'atomic-habits/systems': ([, , m, a, s]) => { let o = '';
    for (let i = 0; i < 9; i++) o += `<rect x="${120 + i * 72}" y="${1100 - i * 90}" width="72" height="${90 + i * 90}" fill="${i % 2 ? m : s}" opacity="${0.5 + i * 0.05}"/>`;
    o += `<circle cx="780" cy="230" r="70" fill="${a}"/><circle cx="780" cy="230" r="110" fill="none" stroke="${a}" stroke-width="4" opacity=".4"/>`;
    return o; },
  'atomic-habits/identity': ([, , m, a, s]) => { let o = '';
    for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) { const on = (r * 9 + c) % 7 !== 3 && (r * 9 + c) % 11 !== 5;
      o += `<rect x="${130 + c * 72}" y="${240 + r * 72}" width="54" height="54" rx="10" fill="${on ? (r < 2 ? a : m) : s}" opacity="${on ? 0.9 : 0.5}"/>`; }
    return o; },
  'atomic-habits/four-laws': ([, , m, a, s]) => { const q = [[m, 0.95], [a, 0.9], [m, 0.6], [s, 0.9]]; let o = '';
    q.forEach(([f, op], i) => { const x = 150 + (i % 2) * 320, y = 260 + Math.floor(i / 2) * 420;
      o += `<rect x="${x}" y="${y}" width="280" height="380" rx="40" fill="${f}" opacity="${op}"/>
      <circle cx="${x + 140}" cy="${y + 190}" r="70" fill="none" stroke="#0d0704" stroke-width="14" opacity=".55"/>
      <line x1="${x + 140}" y1="${y + 190}" x2="${x + 140 + 60 * Math.cos(-1.2 + i)}" y2="${y + 190 + 60 * Math.sin(-1.2 + i)}" stroke="#0d0704" stroke-width="14" stroke-linecap="round" opacity=".55"/>`; });
    return o; },
  'deep-work/rare-valuable': ([, , m, a, s]) => { let o = '';
    for (let i = 0; i < 9; i++) { const y = 260 + i * 100; let d = `M0 ${y}`;
      for (let x = 0; x <= W; x += 30) d += ` L${x} ${y + Math.sin(x / 90 + i) * (22 - i * 2)}`;
      o += `<path d="${d} L${W} ${H} L0 ${H}Z" fill="${i < 3 ? m : s}" opacity="${0.12 + i * 0.06}"/>`; }
    o += `<polygon points="450,820 500,900 450,980 400,900" fill="${a}"/><circle cx="450" cy="900" r="130" fill="${a}" opacity=".12"/>`;
    return o; },
  'deep-work/attention-residue': ([, , m, a, s]) => { let o = '';
    for (let i = 0; i < 7; i++) o += `<circle cx="${280 + i * 28}" cy="${640 - i * 6}" r="${170 - i * 6}" fill="none" stroke="${m}" stroke-width="3" opacity="${0.6 - i * 0.07}"/>`;
    o += `<circle cx="300" cy="640" r="170" fill="${s}" opacity=".7"/><circle cx="620" cy="600" r="170" fill="${a}" opacity=".9"/>`;
    for (let i = 0; i < 26; i++) o += `<circle cx="${330 + rnd() * 260}" cy="${520 + rnd() * 240}" r="${3 + rnd() * 8}" fill="${m}" opacity=".85"/>`;
    return o; },
  'deep-work/boredom': ([, , m, a, s]) => `<line x1="0" y1="900" x2="${W}" y2="900" stroke="${m}" stroke-width="3" opacity=".6"/>
    <circle cx="450" cy="560" r="150" fill="${a}" opacity=".95"/><circle cx="450" cy="560" r="240" fill="${a}" opacity=".08"/>
    <rect x="0" y="900" width="${W}" height="700" fill="${s}" opacity=".35"/>
    ${[0, 1, 2, 3, 4].map(i => `<line x1="${300 - i * 20}" y1="${960 + i * 50}" x2="${600 + i * 20}" y2="${960 + i * 50}" stroke="${a}" stroke-width="5" opacity="${0.4 - i * 0.07}"/>`).join('')}`,
  'deep-work/shutdown': ([, , m, a, s]) => `<rect x="230" y="280" width="440" height="860" rx="16" fill="${s}"/>
    <rect x="250" y="300" width="400" height="820" fill="${a}" opacity=".9"/>
    <polygon points="250,300 520,360 520,1180 250,1120" fill="${m}"/><circle cx="490" cy="760" r="14" fill="${a}"/>
    <circle cx="720" cy="230" r="60" fill="${a}"/><circle cx="745" cy="215" r="56" fill="#08243a"/>`,
  'psychology-of-money/time': ([, , m, a, s]) => { let o = '';
    for (let i = 14; i > 0; i--) o += `<circle cx="450" cy="700" r="${i * 26}" fill="${i % 2 ? s : m}" opacity="${0.35 + (14 - i) * 0.04}"/>`;
    o += `<circle cx="450" cy="700" r="20" fill="${a}"/><circle cx="450" cy="700" r="364" fill="none" stroke="${a}" stroke-width="8"/>`;
    return o; },
  'psychology-of-money/invisible': ([, , m, a, s]) => `<rect x="0" y="560" width="${W}" height="1040" fill="${s}" opacity=".35"/>
    <polygon points="450,330 560,560 340,560" fill="${a}"/>
    <polygon points="340,560 560,560 760,880 640,1180 300,1240 150,900" fill="${m}" opacity=".55"/>
    <line x1="0" y1="560" x2="${W}" y2="560" stroke="${a}" stroke-width="3" opacity=".7"/>`,
  'psychology-of-money/enough': ([, , m, a, s]) => `<path d="M260 380 L640 380 L590 1120 Q450 1160 310 1120 Z" fill="none" stroke="${a}" stroke-width="10"/>
    <path d="M285 700 L615 700 L590 1120 Q450 1160 310 1120 Z" fill="${m}" opacity=".85"/>
    <line x1="210" y1="700" x2="690" y2="700" stroke="${a}" stroke-width="6" stroke-dasharray="20 14"/>`,
  'psychology-of-money/room-for-error': ([, , m, a, s]) => `<rect x="0" y="1000" width="${W}" height="600" fill="${s}" opacity=".5"/>
    <rect x="80" y="700" width="740" height="40" fill="${m}"/>
    <rect x="130" y="740" width="50" height="280" fill="${m}" opacity=".8"/><rect x="720" y="740" width="50" height="280" fill="${m}" opacity=".8"/>
    <rect x="425" y="740" width="50" height="280" fill="${m}" opacity=".8"/>
    <circle cx="450" cy="620" r="60" fill="${a}"/>
    <rect x="80" y="760" width="740" height="10" fill="${a}" opacity=".5"/>`,
};
// More books live in tools/art/books/<book-id>.js: module.exports = { palette: [bgTop, bgBottom, main, accent, soft], art: { '<slug>': p => '<svg shapes>' } }
const fs = require('fs'), path = require('path');
for (const f of fs.existsSync(path.join(__dirname, 'books')) ? fs.readdirSync(path.join(__dirname, 'books')).filter(f => f.endsWith('.js')) : []) {
  const id = f.slice(0, -3), mod = require(path.join(__dirname, 'books', f)); P[id] = mod.palette;
  for (const [slug, fn] of Object.entries(mod.art)) M[`${id}/${slug}`] = fn;
}
const ONLY = process.argv[3];   // optional: only render keys starting with this (e.g. a book id)
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  for (const [key, f] of Object.entries(M)) { if (ONLY && !key.startsWith(ONLY)) continue;
    const [book] = key.split('/'); const p = P[book];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>
      <filter id="n"><feTurbulence baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .06 0"/></filter></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>${f(p)}<rect width="${W}" height="${H}" filter="url(#n)"/></svg>`;
    await pg.setContent(`<body style="margin:0">${svg}</body>`);
    await pg.screenshot({ path: `${process.argv[2]}/${key.replace('/', '__')}.jpg`, type: 'jpeg', quality: 82 });
  }
  await b.close();
})();
