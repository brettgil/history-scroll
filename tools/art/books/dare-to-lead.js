// Dare to Lead (Brené Brown, 2018): original flat geometric art, no text.
// Palette: burnt umber, arena sand, glacier blue, clay.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const ell = (x, y, rx, ry, f, op = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#4a2c17', '#130a05', '#f0c06a', '#7fd0e6', '#a4553a'],
  art: {
    // an oval arena seen from above, tiers of spectators, one bright figure alone in the middle
    'arena': ([, , m, a, s]) => { let o = '';
      for (let t = 0; t < 4; t++) { const rx = 420 - t * 60, ry = 620 - t * 90, n = 46 - t * 7;
        for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2; o += circ(450 + rx * Math.cos(q), 780 + ry * Math.sin(q), 15 - t, s, .5 + t * .12); } }
      o += ell(450, 780, 185, 270, m) + ell(450, 780, 130, 190, m, .5) + circ(450, 760, 52, a) + circ(450, 760, 92, a, .25);
      return o; },
    // a tangled haze on one side resolving into a single straight clear line
    'clear': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) o += `<path d="M450 ${300 + i * 8} C${120 + (i % 3) * 200} ${430 + i * 30} ${800 - (i % 4) * 180} ${560 - i * 20} 450 760" stroke="${s}" stroke-width="12" fill="none" opacity="${0.45 + i * 0.05}"/>`;
      o += `<line x1="450" y1="760" x2="450" y2="1260" stroke="${a}" stroke-width="22" stroke-linecap="round"/>`;
      o += circ(450, 760, 46, m) + circ(450, 1260, 80, m) + circ(450, 1260, 140, m, .15);
      return o; },
    // a compass with two long needles (two values) over a ring of many small faded ones
    'values': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 40; i++) { const q = i / 40 * Math.PI * 2; o += circ(450 + 345 * Math.cos(q), 740 + 345 * Math.sin(q), 14, s, .8); }
      o += `<circle cx="450" cy="740" r="270" fill="none" stroke="${m}" stroke-width="12"/>`;
      o += `<polygon points="450,500 495,740 405,740" fill="${m}"/><polygon points="450,980 495,740 405,740" fill="${m}" opacity=".4"/>`;
      o += `<polygon points="690,740 450,695 450,785" fill="${a}"/><polygon points="210,740 450,695 450,785" fill="${a}" opacity=".4"/>`;
      o += circ(450, 740, 34, '#130a05') + circ(450, 740, 14, m);
      return o; },
    // a glass jar slowly filling with marbles
    'marbles': ([, , m, a, s]) => { let o = '';
      o += `<path d="M250 430 L650 430 L650 500 Q720 560 720 660 L720 1150 Q720 1230 640 1230 L260 1230 Q180 1230 180 1150 L180 660 Q180 560 250 500 Z" fill="${a}" fill-opacity=".10" stroke="${a}" stroke-width="12"/>`;
      o += rect(230, 370, 440, 66, a, .9, 18);
      const cols = [m, a, s];
      for (let r = 0; r < 6; r++) for (let c = 0; c < (r % 2 ? 6 : 7); c++) o += circ(225 + c * 75 + (r % 2 ? 37 : 0), 1190 - r * 66, 34, cols[(r * 2 + c) % 3]);
      o += circ(450, 620, 34, m) + circ(430, 270, 34, m, .9) + circ(485, 160, 34, a, .6);
      return o; },
  },
};
