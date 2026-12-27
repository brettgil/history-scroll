// Start Where You Are (Pema Chödrön, 1994): original flat geometric art, no text.
// Palette: deep maroon-plum, saffron gold, warm rose, sage.
const c = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const ring = (x, y, r, col, w, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`;
const line = (d, col, w, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
module.exports = {
  palette: ['#5c1a1e', '#170506', '#f5a623', '#f7c9b6', '#8a9a6b'],
  art: {
    // an imperfect, cracked disc cradled by two arcs
    'soft-spot': ([, , m, a, s]) => { let o = c(450, 660, 340, m, .07) + c(450, 660, 210, m);
      o += `<polyline points="560,480 520,550 565,590 530,660" fill="none" stroke="#3c1013" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>`;
      o += c(420, 690, 66, a) + line('M150 800 C190 1130 710 1130 750 800', s, 34) + line('M210 900 C300 1200 600 1200 690 900', a, 14, .7);
      return o; },
    // dark dots drawn in, light rings sent out
    'tonglen': ([, , m, a, s]) => { let o = '';
      for (let i = 1; i <= 5; i++) o += ring(450, 720, 90 + i * 66, m, 14 - i * 2, 1 - i * .15);
      o += c(450, 720, 105, a);
      for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2 + .2, R = 330 - (i % 4) * 55; o += c(450 + R * Math.cos(t), 720 + R * Math.sin(t), 14 + (i % 4) * 5, s); }
      return o; },
    // a stack of small tablets, like slogan cards
    'slogans': ([, , m, a, s]) => { let o = '';
      const cols = [m, a, s, m, a];
      cols.forEach((f, i) => { const y = 340 + i * 170, x = 190 + (i % 2 ? 60 : -10);
        o += `<rect x="${x}" y="${y}" width="480" height="130" rx="65" fill="${f}" opacity="${1 - i * .08}" transform="rotate(${(i % 2 ? 4 : -4)} ${x + 240} ${y + 65})"/>`;
        o += c(x + 75, y + 65, 30, '#3c1013', .65); });
      return o; },
    // a cave arch with small shapes inside, one figure sitting calmly
    'demons': ([, , m, a, s]) => { let o = '';
      o += `<path d="M90 1250 L90 720 C90 250 810 250 810 720 L810 1250 Z" fill="${s}" opacity=".55"/>`;
      o += `<path d="M180 1250 L180 760 C180 380 720 380 720 760 L720 1250 Z" fill="#170506"/>`;
      o += c(450, 960, 62, a) + `<path d="M330 1180 Q450 960 570 1180 Z" fill="${a}"/>` + c(450, 960, 130, m, .12);
      [[300, 650, 44], [600, 640, 52], [450, 540, 34], [260, 880, 28], [650, 860, 30]].forEach(([x, y, r], i) => { o += `<polygon points="${x},${y - r} ${x + r},${y + r} ${x - r},${y + r}" fill="${m}" opacity="${.95 - i * .08}"/>` + c(x - r * .25, y + r * .35, 6, '#170506') + c(x + r * .25, y + r * .35, 6, '#170506'); });
      o += `<rect x="60" y="1250" width="780" height="26" rx="13" fill="${m}" opacity=".7"/>`;
      return o; },
  },
};
