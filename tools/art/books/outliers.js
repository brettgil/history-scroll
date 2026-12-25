// Outliers (Malcolm Gladwell, 2008): original flat geometric art, no text.
// Palette: dark olive, lime, tangerine, moss.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#2b3014', '#0a0b04', '#b5d15a', '#ff8c42', '#5d682a'],
  art: {
    // twelve months as a calendar of dots that shrink, the first three brightest
    'birthdays': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 12; i++) { const x = 190 + (i % 3) * 260, y = 420 + Math.floor(i / 3) * 250;
        o += circ(x, y, 108 - i * 7, i < 3 ? a : (i < 6 ? m : s), i < 3 ? 1 : .95 - i * .03); }
      o += `<line x1="90" y1="270" x2="810" y2="270" stroke="${m}" stroke-width="10" stroke-linecap="round"/>` + circ(90, 270, 24, a);
      return o; },
    // rising stacks of small blocks, one block per hour, around a clock ring
    'hours': ([, , m, a, s]) => { let o = '';
      [2, 3, 5, 7, 10, 14].forEach((n, c) => { for (let r = 0; r < n; r++) o += rect(135 + c * 108, 1300 - r * 58, 90, 46, r === n - 1 ? a : (c % 2 ? m : s), r === n - 1 ? 1 : .9, 8); });
      o += `<circle cx="270" cy="410" r="150" fill="none" stroke="${m}" stroke-width="16"/>`;
      o += `<path d="M270 410 L270 300 M270 410 L350 450" stroke="${a}" stroke-width="18" stroke-linecap="round" fill="none"/>` + circ(270, 410, 18, a);
      return o; },
    // an aircraft silhouette on a dipping path toward a ridge, speech arcs behind
    'cockpit': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="0,1600 0,1320 260,1230 430,1300 660,1010 900,1190 900,1600" fill="${s}"/>`;
      o += `<path d="M70 330 Q380 420 600 890" stroke="${m}" stroke-width="10" stroke-dasharray="6 30" stroke-linecap="round" fill="none"/>`;
      o += `<g transform="translate(455 640) rotate(55)"><rect x="-190" y="-30" width="380" height="60" rx="30" fill="${m}"/><polygon points="20,-20 -90,-190 -40,-190 110,-20" fill="${m}"/><polygon points="20,20 -90,190 -40,190 110,20" fill="${m}"/><polygon points="-160,-20 -210,-95 -180,-95 -110,-20" fill="${m}"/><polygon points="-160,20 -210,95 -180,95 -110,20" fill="${m}"/></g>`;
      [70, 130, 190].forEach((r, i) => o += `<path d="M${660} ${520 - r} A${r} ${r} 0 0 1 ${660 + r} 520" stroke="${a}" stroke-width="18" fill="none" stroke-linecap="round" opacity="${1 - i * .28}"/>`);
      o += circ(660, 520, 22, a);
      return o; },
    // terraced paddies with rows of seedlings under a low sun
    'paddies': ([, , m, a, s]) => { let o = circ(450, 430, 150, a) + circ(450, 430, 220, a, .1);
      for (let i = 0; i < 6; i++) { const y = 700 + i * 150, d = i % 2 ? -70 : 70;
        o += `<path d="M0 ${y} Q450 ${y + d} 900 ${y} L900 1600 L0 1600Z" fill="${i % 2 ? '#3f481c' : s}"/>`;
        for (let c = 0; c < 9; c++) { const x = 60 + c * 98, t = x / 900, yy = y + 2 * t * (1 - t) * d + 75;
          o += `<path d="M${x} ${yy} q-6 -26 -20 -40 M${x} ${yy} l0 -50 M${x} ${yy} q6 -26 20 -40" stroke="${m}" stroke-width="7" fill="none" stroke-linecap="round"/>`; } }
      return o; },
  },
};
