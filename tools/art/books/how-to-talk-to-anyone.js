// How to Talk to Anyone (Leil Lowndes, 2003): original flat geometric art, no text.
// Palette: deep sea blue night, warm coral, butter yellow, periwinkle.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#14245c', '#050a1f', '#ff7a66', '#ffe08a', '#6f86d6'],
  art: {
    // a smile that opens in stages, growing brighter
    'smile': ([, , m, a, s]) => { let o = circ(450, 800, 340, s, .18);
      o += circ(330, 690, 36, a) + circ(570, 690, 36, a);
      [[60, 1, s, .5], [130, 2, s, .8], [220, 3, m, 1]].forEach(([d, i, f, op]) => o += `<path d="M230 860 Q450 ${860 + d * 2} 670 860" stroke="${f}" stroke-width="${10 + i * 12}" fill="none" stroke-linecap="round" opacity="${op}"/>`);
      for (let i = 0; i < 9; i++) { const t = Math.PI + (i + .5) / 9 * Math.PI; o += `<line x1="${450 + Math.cos(t) * 380}" y1="${800 + Math.sin(t) * 380}" x2="${450 + Math.cos(t) * 440}" y2="${800 + Math.sin(t) * 440}" stroke="${a}" stroke-width="14" stroke-linecap="round"/>`; }
      return o; },
    // two eyes joined by a gentle thread
    'eyes': ([, , m, a, s]) => { let o = '';
      const eye = (cx, cy) => `<path d="M${cx - 250} ${cy} Q${cx} ${cy - 240} ${cx + 250} ${cy} Q${cx} ${cy + 240} ${cx - 250} ${cy}Z" fill="#f4f1ff"/>` + circ(cx, cy, 108, s) + circ(cx, cy, 52, '#050a1f') + circ(cx + 30, cy - 34, 20, a);
      o += `<path d="M330 520 C760 700 140 900 570 1080" stroke="${a}" stroke-width="14" fill="none" stroke-dasharray="6 30" stroke-linecap="round"/>`;
      o += eye(330, 500) + eye(570, 1100);
      o += circ(720, 370, 30, m) + circ(180, 1240, 30, m);
      return o; },
    // one shape turning fully to face a newcomer
    'pivot': ([, , m, a, s]) => { let o = '';
      o += `<path d="M230 560 A260 260 0 0 1 640 560" stroke="${a}" stroke-width="18" fill="none" stroke-linecap="round"/><polygon points="610,540 682,520 668,598" fill="${a}"/>`;
      o += `<polygon points="320,900 800,650 800,1150" fill="${a}" opacity=".16"/>`;
      o += circ(280, 900, 145, m) + `<polygon points="398,815 500,900 398,985" fill="${m}"/>` + circ(345, 865, 24, '#050a1f');
      o += circ(700, 900, 90, s) + circ(665, 875, 16, '#050a1f');
      o += rect(100, 1190, 700, 20, s, .7, 10);
      return o; },
    // a speech bubble echoed back in fading rings
    'echo': ([, , m, a, s]) => { let o = '';
      const bub = (x, y, f, tail, op) => `<g opacity="${op}">${rect(x, y, 430, 230, f, 1, 100)}<polygon points="${tail}" fill="${f}"/></g>`;
      o += bub(110, 390, m, '190,590 170,710 300,610', 1);
      [0, 1, 2].forEach(i => o += circ(225 + i * 100, 505, 28, '#050a1f', .75));
      o += bub(360, 860, a, '700,1060 730,1180 590,1085', 1);
      [0, 1, 2].forEach(i => o += circ(475 + i * 100, 975, 28, '#050a1f', .75));
      [1, 2].forEach(i => o += `<rect x="${360 - i * 36}" y="${860 - i * 30}" width="${430 + i * 72}" height="${230 + i * 60}" rx="${100 + i * 30}" fill="none" stroke="${a}" stroke-width="8" opacity="${.5 - i * .17}"/>`);
      o += circ(720, 500, 22, s) + circ(780, 450, 34, s, .7) + circ(160, 1200, 34, s, .7) + circ(220, 1150, 22, s);
      return o; },
  },
};
