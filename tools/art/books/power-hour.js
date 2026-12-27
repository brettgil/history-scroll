// Power Hour (Adrienne Herbert, 2020): original flat geometric art, no text.
// Palette: night indigo-to-ember dawn, apricot, sunflower, periwinkle.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const pt = (cx, cy, r, deg) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
module.exports = {
  palette: ['#231b4d', '#a8432f', '#ffb36b', '#ffe45c', '#8e9bff'],
  art: {
    // a clock dial with one lit hour-wedge, over a horizon
    'hour': ([t, , m, a, s]) => { const cx = 450, cy = 700, R = 300; let o = circ(cx, cy, R + 60, s, .16) + circ(cx, cy, R, t);
      const [x1, y1] = pt(cx, cy, R - 25, 150), [x2, y2] = pt(cx, cy, R - 25, 180);
      o += `<path d="M${cx} ${cy} L${x1} ${y1} A${R - 25} ${R - 25} 0 0 1 ${x2} ${y2} Z" fill="${a}"/>`;
      for (let i = 0; i < 12; i++) { const [x, y] = pt(cx, cy, R - 55, i * 30); o += circ(x, y, i % 3 ? 9 : 16, m); }
      o += circ(cx, cy, 24, m) + rect(70, 1180, 760, 16, m, 1, 8) + rect(150, 1230, 600, 14, m, .55, 7) + rect(250, 1275, 400, 12, m, .3, 6);
      return o; },
    // steps that grow from tiny to tall, a dot starting on the first
    'steps': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 7; i++) { const h = 70 + i * 105; o += rect(100 + i * 102, 1260 - h, 88, h, i % 2 ? s : m, .95, 16); }
      o += circ(144, 1135, 34, a);
      for (let i = 1; i < 7; i++) o += circ(144 + i * 102, 1135 - i * 105, 10 + i, a, .75);
      return o; },
    // crescent moon and a pillow-like bar, the sun still below the horizon
    'night': ([, , m, a, s]) => { let o = `<mask id="c"><rect width="900" height="1600" fill="white"/><circle cx="530" cy="490" r="205" fill="black"/></mask><g mask="url(#c)">${circ(430, 560, 220, a)}</g>`;
      [[150, 300, 9], [720, 260, 12], [760, 620, 8], [190, 760, 11], [640, 820, 7], [320, 230, 6]].forEach(([x, y, r]) => o += circ(x, y, r, m));
      o += `<path d="M250 1180 A200 200 0 0 1 650 1180 Z" fill="${m}" opacity=".55"/>` + rect(70, 1180, 760, 110, s, 1, 55) + rect(130, 1320, 640, 16, s, .5, 8);
      return o; },
    // several circles of people linked to one another
    'people': ([, , m, a, s]) => { const p = [[450, 700, 95, a], [220, 450, 60, m], [700, 480, 70, s], [190, 930, 70, s], [690, 960, 60, m], [450, 1190, 50, m], [450, 300, 40, s]]; let o = '';
      [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 6], [3, 5], [4, 5], [1, 3], [2, 4]].forEach(([i, j]) => o += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}" stroke="${m}" stroke-width="7" opacity=".5"/>`);
      o += circ(450, 700, 175, a, .16); p.forEach(([x, y, r, f]) => o += circ(x, y, r, f));
      return o; },
  },
};
