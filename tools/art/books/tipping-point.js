// The Tipping Point (Malcolm Gladwell, 2000): original flat geometric art, no text.
// Palette: warm charcoal, signal orange, chalk white, taupe.
const W = 900, H = 1600;
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const line = (x1, y1, x2, y2, f, sw, op = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`;
module.exports = {
  palette: ['#3a302b', '#0f0b09', '#ff7a1a', '#f6efe3', '#8a776a'],
  art: {
    // three big hubs linked to many small points
    'few': ([, , m, a, s]) => { let o = '';
      [[300, 500, 9, 200], [630, 800, 11, 230], [330, 1150, 9, 200]].forEach(([x, y, n, r], k) => { for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2 + k, u = x + Math.cos(t) * r, v = y + Math.sin(t) * r; o += line(x, y, u, v, s, 7) + circ(u, v, 24, a); } });
      o += line(300, 500, 630, 800, m, 16) + line(630, 800, 330, 1150, m, 16);
      o += circ(300, 500, 72, m) + circ(630, 800, 88, m) + circ(330, 1150, 72, m);
      return o; },
    // one shape that stays caught while others slide past
    'stick': ([, , m, a, s]) => { let o = '';
      o += `<g transform="rotate(-14 450 800)">`;
      for (let i = 0; i < 6; i++) o += rect(60, 340 + i * 180, 780, 18, s, .7, 9);
      [[150, 300], [640, 480], [250, 1020], [700, 1200], [380, 1380]].forEach(([x, y]) => o += line(x - 110, y, x - 40, y, s, 10, .8) + circ(x, y, 32, a, .85));
      o += `</g>` + circ(450, 800, 250, m, .15) + circ(450, 800, 160, m) + circ(450, 800, 70, a) + circ(450, 800, 28, m);
      return o; },
    // a block of windows, one broken, being put right
    'context': ([, , m, a, s]) => { let o = rect(140, 330, 620, 1010, s, .55, 14);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const x = 185 + c * 140, y = 385 + r * 185; o += rect(x, y, 105, 135, r === 2 && c === 1 ? '#0f0b09' : a, r === 2 && c === 1 ? 1 : .9, 6);
        if (r === 2 && c === 1) o += `<polygon points="${x},${y} ${x + 45},${y + 55} ${x + 105},${y + 10} ${x + 70},${y + 70} ${x + 105},${y + 135} ${x + 50},${y + 90} ${x},${y + 125} ${x + 30},${y + 68}" fill="${m}"/>`; }
      o += `<circle cx="377" cy="822" r="125" fill="none" stroke="${m}" stroke-width="12" stroke-dasharray="20 18"/>` + rect(90, 1340, 720, 26, m, 1, 13);
      return o; },
    // a tight cluster of dots, then a second cluster budding off
    'rule-150': ([, , m, a, s]) => { let o = '';
      const cluster = (cx, cy, n, f) => { for (let i = 0; i < n; i++) { const r = 24 * Math.sqrt(i + .5), t = i * 2.39996; o += circ(cx + r * Math.cos(t), cy + r * Math.sin(t), 15, f); } };
      o += `<circle cx="390" cy="640" r="335" fill="none" stroke="${s}" stroke-width="14"/><circle cx="590" cy="1200" r="230" fill="none" stroke="${m}" stroke-width="14" stroke-dasharray="28 24"/>`;
      cluster(390, 640, 150, a); cluster(590, 1200, 60, m);
      return o; },
  },
};
