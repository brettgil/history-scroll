// Talking to Strangers (Malcolm Gladwell, 2019): original flat geometric art, no text.
// Palette: dusk indigo blue, apricot, mint, steel.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const person = (x, y, f, k = 1, op = 1) => `<g opacity="${op}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-70" r="34" fill="${f}"/><path d="M-55 80 L-55 10 Q-55 -28 0 -28 Q55 -28 55 10 L55 80Z" fill="${f}"/></g>`;
module.exports = {
  palette: ['#2c3a63', '#0a0d18', '#f4b06c', '#8fe0bd', '#52659a'],
  art: {
    // an open half-circle of welcome, small doubts stacking up beneath it
    'default-to-truth': ([, , m, a, s]) => { let o = '';
      o += circ(450, 620, 330, s, .25) + `<path d="M170 620 A280 280 0 0 1 730 620Z" fill="${m}"/>`;
      o += `<path d="M170 660 A280 280 0 0 0 730 660Z" fill="${s}" opacity=".8"/>`;
      let n = 0; [5, 4, 3, 2, 1].forEach((c, r) => { for (let i = 0; i < c; i++) o += circ(450 - (c - 1) * 55 + i * 110, 1330 - r * 92, 42, n++ === 14 ? a : s, n > 14 ? 1 : .9); });
      return o; },
    // a calm mask in front, a different shape behind it
    'transparency': ([, , m, a, s]) => { let o = '';
      o += circ(540, 700, 270, a, .9);
      for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; o += `<line x1="${540 + Math.cos(t) * 290}" y1="${700 + Math.sin(t) * 290}" x2="${540 + Math.cos(t) * 345}" y2="${700 + Math.sin(t) * 345}" stroke="${a}" stroke-width="10" stroke-linecap="round" opacity=".6"/>`; }
      o += `<path d="M150 520 Q360 440 570 520 L560 860 Q500 1040 360 1090 Q220 1040 160 860Z" fill="${m}"/>`;
      o += rect(225, 660, 90, 22, '#0a0d18', .85, 11) + rect(405, 660, 90, 22, '#0a0d18', .85, 11) + rect(280, 880, 160, 20, '#0a0d18', .85, 10);
      o += rect(200, 1280, 500, 18, s, 1, 9);
      return o; },
    // a safety net under a suspension bridge
    'coupling': ([, , m, a, s]) => { let o = '';
      o += circ(450, 330, 120, m, .95) + circ(450, 330, 200, m, .12);
      o += rect(200, 450, 36, 680, s) + rect(664, 450, 36, 680, s);
      o += `<path d="M0 760 Q110 640 218 470 Q450 1010 682 470 Q790 640 900 760" fill="none" stroke="${m}" stroke-width="10"/>`;
      for (let x = 260; x <= 640; x += 63) { const t = (x - 218) / 464, y = 470 + 4 * 270 * t * (1 - t); o += `<line x1="${x}" y1="${y}" x2="${x}" y2="900" stroke="${m}" stroke-width="4" opacity=".6"/>`; }
      o += rect(0, 900, 900, 40, s);
      for (let i = 0; i <= 18; i++) o += `<line x1="${i * 50}" y1="940" x2="${i * 50 + 100}" y2="1070" stroke="${a}" stroke-width="5"/><line x1="${i * 50}" y1="940" x2="${i * 50 - 100}" y2="1070" stroke="${a}" stroke-width="5"/>`;
      o += rect(0, 1066, 900, 8, a);
      for (let i = 0; i < 5; i++) o += `<path d="M${40 + i * 30} ${1230 + i * 70} q60 -30 120 0 t120 0 t120 0 t120 0 t120 0 t120 0" fill="none" stroke="${s}" stroke-width="8" opacity="${.9 - i * .15}"/>`;
      return o; },
    // a road, a lane line and two lights facing each other in the dusk
    'sandra-bland': ([, , m, a, s]) => { let o = '';
      o += circ(450, 560, 170, m, .9) + rect(0, 640, 900, 960, '#0a0d18', 1);
      o += `<polygon points="410,640 490,640 900,1600 0,1600" fill="${s}" opacity=".55"/>`;
      for (let i = 0; i < 6; i++) { const y = 690 + i * i * 26 + i * 40, w = 6 + i * 5; o += rect(450 - w / 2, y, w, 30 + i * 22, m, .95, 3); }
      o += `<line x1="0" y1="640" x2="900" y2="640" stroke="${m}" stroke-width="4" opacity=".7"/>`;
      o += circ(230, 420, 14, a) + circ(660, 300, 9, a, .8) + circ(760, 470, 12, a, .6) + circ(130, 250, 8, a, .6);
      o += `<g transform="translate(450 1400)"><path d="M-22 40 C-90 -20 -60 -80 -22 -80 C-4 -80 0 -62 0 -56 C0 -62 4 -80 22 -80 C60 -80 90 -20 22 40 L0 58Z" fill="${a}"/></g>`;
      return o; },
  },
};
