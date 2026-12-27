// How to Raise Successful People (Esther Wojcicki, 2019): original flat geometric art, no text.
// Palette: deep teal-navy, warm cream, sunflower, coral pink.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const poly = (p, f, op = 1) => `<polygon points="${p}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#0f4a63', '#04131c', '#fbf0d9', '#ffc53d', '#f2818c'],
  art: {
    // a large dot passing a glowing key-like square across to a small dot
    'handoff': ([, , m, a, s]) => { let o = rect(0, 1180, 900, 420, s, .16);
      o += circ(220, 960, 150, m) + circ(690, 1030, 85, s);
      o += `<path d="M250 760 Q450 380 670 880" fill="none" stroke="${a}" stroke-width="12" stroke-dasharray="2 34" stroke-linecap="round"/>`;
      o += circ(470, 570, 140, a, .14) + rect(410, 510, 120, 120, a, 1, 24) + circ(470, 570, 24, '#0f4a63');
      return o; },
    // different shapes, each with its own space, none forced to match
    'shapes': ([, , m, a, s]) => { let o = '';
      o += circ(270, 500, 150, a) + rect(500, 360, 270, 270, s, 1, 30);
      o += poly('250,780 420,1080 80,1080', m) + poly('640,740 800,900 640,1060 480,900', a, .75);
      o += poly('450,1130 560,1194 560,1322 450,1386 340,1322 340,1194', s);
      return o; },
    // rising steps with a small dot climbing and a larger one watching from below
    'steps': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 6; i++) o += rect(90 + i * 122, 1140 - i * 120, 118, 460 + i * 120, i % 2 ? s : m, .35 + i * .12, 14);
      o += circ(150, 1010, 80, m) + circ(637, 490, 48, a) + circ(637, 490, 90, a, .18);
      o += circ(760, 330, 60, a, .9);
      return o; },
    // a round table seen from above with many seats and pieces fitting together
    'table': ([, , m, a, s]) => { let o = circ(450, 780, 260, m, .12) + `<circle cx="450" cy="780" r="260" fill="none" stroke="${m}" stroke-width="10"/>`;
      for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; o += circ(450 + 345 * Math.cos(an), 780 + 345 * Math.sin(an), 54, i % 3 === 0 ? a : i % 3 === 1 ? s : m); }
      o += rect(330, 660, 112, 112, a, 1, 10) + rect(458, 660, 112, 112, s, 1, 10) + rect(330, 788, 112, 112, s, 1, 10) + rect(458, 788, 112, 112, a, 1, 10);
      return o; },
  },
};
