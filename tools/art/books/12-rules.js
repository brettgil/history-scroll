// 12 Rules for Life (Jordan B. Peterson, 2018): original flat geometric art, no text.
// Palette: deep petrol, coral red, sand, steel teal.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const line = (d, f, w, op = 1) => `<path d="${d}" stroke="${f}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
module.exports = {
  palette: ['#123c4a', '#041014', '#ee6a4f', '#f2e2b3', '#2c6a72'],
  art: {
    // a slumped column beside an upright one
    'posture': ([, , m, a, s]) => { let o = rect(90, 1200, 720, 20, s, 1, 10);
      for (let i = 0; i < 7; i++) { const x = 250 + Math.pow(i / 6, 2) * -130; o += circ(x, 1140 - i * 95 + Math.pow(i / 6, 3) * 90, 52 - i * 2, s, .9); }
      for (let i = 0; i < 9; i++) o += circ(600, 1140 - i * 95, 52 - i * 2, i > 6 ? a : m);
      o += circ(600, 320, 120, a, .15) + circ(600, 320, 190, a, .07);
      return o; },
    // a small shape held inside two cupping arcs
    'care': ([, , m, a, s]) => { let o = circ(450, 700, 360, s, .18) + circ(450, 700, 250, s, .25);
      o += line('M150 650 C150 1020 330 1140 420 1150', m, 70) + line('M750 650 C750 1020 570 1140 480 1150', m, 70);
      o += circ(450, 720, 130, a) + rect(425, 645, 50, 150, m, 1, 14) + rect(375, 695, 150, 50, m, 1, 14);
      return o; },
    // a staircase of small steps, each dot one above the last
    'yesterday': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 8; i++) { const x = 110 + i * 86, y = 1110 - i * 75; o += rect(x, y, 78, 1250 - y, i === 7 ? m : s, .5 + i * .07, 10); }
      o += circ(110 + 6 * 86 + 39, 1110 - 6 * 75 - 50, 36, a, .35) + circ(110 + 7 * 86 + 39, 1110 - 7 * 75 - 50, 38, a);
      o += line('M665 560 Q700 470 745 500', a, 10);
      return o; },
    // a tidy house with a clear grid, the wider tangle outside
    'house': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 12; i++) { const x = 80 + (i * 197) % 740, y = 230 + (i * 89) % 330; o += line(`M${x} ${y} q ${40 + i * 3} ${-50 + i * 9} ${90} ${i % 2 ? 30 : -20}`, s, 12); }
      o += `<polygon points="450,560 780,830 120,830" fill="${m}"/>` + rect(180, 830, 540, 400, a, 1, 8);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) o += rect(230 + c * 165, 880 + r * 170, 110, 110, r === 1 && c === 1 ? m : s, 1, 10);
      o += rect(90, 1230, 720, 18, s, 1, 9);
      return o; },
  },
};
