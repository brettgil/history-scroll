// Ikigai (Héctor García and Francesc Miralles, 2016): original flat geometric art, no text.
// Palette: deep persimmon-plum dusk, warm paper, vermilion, moss.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const poly = (p, f, op = 1) => `<polygon points="${p}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#5a2a3a', '#1a0a12', '#f3e6cf', '#ee5a36', '#7d9a62'],
  art: {
    // a sunrise over hills with many small everyday dots gathering toward it
    'circles': ([, , m, a, s]) => { let o = circ(450, 700, 330, a, .1) + circ(450, 700, 190, a);
      o += `<path d="M0 860 Q230 700 470 860 T900 830 L900 1600 L0 1600Z" fill="${s}" opacity=".85"/>`;
      o += `<path d="M0 1050 Q300 920 560 1060 T900 1020 L900 1600 L0 1600Z" fill="#2c1520"/>`;
      [[170, 1240, 26], [300, 1160, 18], [430, 1270, 34], [590, 1150, 22], [720, 1250, 28], [500, 1060, 12], [430, 960, 9]].forEach(([x, y, r], i) => o += circ(x, y, r, i % 3 === 1 ? a : m));
      return o; },
    // garden rows in perspective, and a ring of friends
    'garden': ([, , m, a, s]) => { let o = '';
      for (let i = -4; i <= 4; i++) o += poly(`${450 + i * 22},760 ${450 + i * 22 + 12},760 ${450 + i * 190 + 110},1600 ${450 + i * 190},1600`, s, .75);
      for (let r = 0; r < 5; r++) for (let i = -3; i <= 3; i++) { const t = (r + 1) / 5, y = 820 + 520 * t * t + 40 * r; o += circ(450 + i * (40 + 130 * t * t + 8 * r), y, 8 + 22 * t, s); }
      for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + i * 2 * Math.PI / 7, x = 450 + 200 * Math.cos(an), y = 450 + 200 * Math.sin(an); o += circ(x, y, 46, i ? m : a); }
      o += `<circle cx="450" cy="450" r="200" fill="none" stroke="${m}" stroke-width="8" opacity=".4"/>` + circ(450, 450, 70, a, .25);
      return o; },
    // smooth current lines carrying one dot
    'flow': ([, , m, a, s]) => { let o = '';
      for (let k = 0; k < 13; k++) { let d = ''; for (let x = -20; x <= 920; x += 20) { const y = 330 + k * 78 + Math.sin(x / 140 + k * .22) * 95; d += `${d ? 'L' : 'M'}${x} ${y} `; }
        o += `<path d="${d}" fill="none" stroke="${k === 6 ? a : k % 2 ? m : s}" stroke-width="${k === 6 ? 26 : 10}" opacity="${k === 6 ? 1 : .55}" stroke-linecap="round"/>`; }
      const x = 600; o += circ(x, 330 + 468 + Math.sin(x / 140 + 6 * .22) * 95, 62, m);
      return o; },
    // a shrine-like roof built in one plot beside the outline where the next will rise
    'shrine': ([, , m, a, s]) => { let o = circ(680, 360, 90, a);
      o += rect(0, 1140, 900, 460, s, .5);
      o += poly('100,720 290,540 480,720', m) + `<path d="M250 500 L380 640 M330 500 L200 640" stroke="${m}" stroke-width="18" stroke-linecap="round"/>`;
      o += rect(140, 720, 300, 40, a);
      [160, 280, 400].forEach(x => o += rect(x - 14, 760, 28, 330, m));
      o += rect(120, 1090, 340, 50, m, 1, 6);
      o += `<path d="M520 860 L660 730 L800 860 M540 860 L780 860 M560 860 L560 1100 M660 860 L660 1100 M760 860 L760 1100 M520 1115 L800 1115" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="22 20" opacity=".75"/>`;
      o += `<path d="M290 1220 Q450 1340 650 1220" fill="none" stroke="${a}" stroke-width="16" stroke-linecap="round"/>` + poly('670,1200 610,1206 648,1256', a);
      return o; },
  },
};
