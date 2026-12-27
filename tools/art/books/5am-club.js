// The 5 AM Club (Robin Sharma, 2018): original flat geometric art, no text.
// Palette: pre-dawn aubergine, peach orange, pale butter, mauve.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const line = (d, f, w, op = 1) => `<path d="${d}" stroke="${f}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const pt = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
const arc = (cx, cy, r, a0, a1, f, w) => line(`M${pt(cx, cy, r, a0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(cx, cy, r, a1)}`, f, w);
module.exports = {
  palette: ['#4b2147', '#0f0613', '#ff9d5c', '#ffe7a3', '#96527a'],
  art: {
    // a dial cut into three equal arcs
    'formula': ([, , m, a, s]) => { let o = circ(450, 700, 360, s, .18);
      [m, a, s].forEach((f, i) => o += arc(450, 700, 270, -82 + i * 120, 22 + i * 120, f, 90));
      o += line('M450 700 L450 520', a, 22) + line('M450 700 L575 700', m, 22) + circ(450, 700, 30, a);
      o += rect(120, 1180, 190, 60, m, 1, 16) + rect(355, 1180, 190, 60, a, 1, 16) + rect(590, 1180, 190, 60, s, 1, 16);
      return o; },
    // a sun rising over layered horizon bands
    'victory': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) { const g = -160 + i * 20 - 10; o += line(`M${pt(450, 900, 330, g)} L${pt(450, 900, 420, g)}`, a, 14, .6); }
      o += `<path d="M190 900 A260 260 0 0 1 710 900 Z" fill="${a}"/>`;
      o += rect(0, 900, 900, 90, m) + rect(0, 990, 900, 110, s) + rect(0, 1100, 900, 500, s, .45);
      return o; },
    // one clear ring keeping scattered fragments outside
    'bubble': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 44; i++) { const [x, y] = pt(450, 720, 350 + (i * 53) % 130, i * 137.5); if (x < 40 || x > 860) continue;
        o += i % 2 ? circ(x, y, 12 + i % 4 * 5, m, .7) : rect(x - 18, y - 18, 36, 36, s, .9, 6); }
      o += circ(450, 720, 270, a, .1) + `<circle cx="450" cy="720" r="270" fill="none" stroke="${a}" stroke-width="18"/>` + circ(450, 720, 80, a);
      return o; },
    // two interlocking loops: a bright effort cycle and a quiet rest cycle
    'cycles': ([, , m, a, s]) => { let o = '';
      o += circ(450, 500, 150, m, .9);
      o += arc(450, 500, 240, 130, 410, m, 56);
      o += arc(450, 920, 240, -50, 230, s, 56);
      o += `<path d="M390 920 a110 110 0 1 0 140 -105 a85 85 0 1 1 -140 105 Z" fill="${a}"/>`;
      return o; },
  },
};
