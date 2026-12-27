// Chatter (Ethan Kross, 2021): original flat geometric art, no text.
// Palette: slate teal night, soft cyan, coral-pink, cream.
const c = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const ring = (x, y, r, col, w, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`;
const line = (d, col, w, op = 1, dash = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" stroke-dasharray="${dash}"/>`;
module.exports = {
  palette: ['#10324a', '#040c14', '#5ee0d8', '#ff8fa3', '#2b5876'],
  art: {
    // a tangle on the left figure, a calm echo of it facing across
    'own-name': ([, , m, a, s]) => { let o = '', d = 'M250 640';
      for (let i = 1; i < 34; i++) { const t = i * 2.3, r = 40 + (i * 37) % 110; d += ` Q${250 + r * Math.cos(t + 1)} ${640 + r * Math.sin(t + 1)} ${250 + r * .8 * Math.cos(t + 2)} ${640 + r * .8 * Math.sin(t + 2)}`; }
      o += c(250, 640, 180, s, .45) + line(d, a, 7, .95);
      o += c(660, 640, 180, s, .45) + ring(660, 640, 130, m, 12) + ring(660, 640, 70, m, 10, .7) + c(660, 640, 20, m);
      o += line('M270 900 C350 1060 550 1060 640 900', m, 14) + `<polygon points="650,870 672,935 608,915" fill="${m}"/>`;
      o += c(250, 1150, 60, a) + c(660, 1150, 60, m);
      return o; },
    // a small figure-dot above, looking down on a scene of two dots
    'fly-on-wall': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="690,330 150,1180 750,1180" fill="${m}" opacity=".13"/>`;
      o += c(690, 330, 46, m) + `<ellipse cx="640" cy="290" rx="55" ry="26" fill="${m}" opacity=".5" transform="rotate(35 640 290)"/><ellipse cx="740" cy="290" rx="55" ry="26" fill="${m}" opacity=".5" transform="rotate(-35 740 290)"/>`;
      o += `<rect x="130" y="1180" width="640" height="26" rx="13" fill="${s}"/>`;
      o += c(300, 1090, 80, a) + c(600, 1090, 80, s) + line('M385 1040 Q450 980 515 1040', a, 12, 1, '2 30');
      return o; },
    // one big dot near, shrinking copies receding along a path to a horizon
    'long-view': ([, , m, a, s]) => { let o = `<rect x="0" y="520" width="900" height="6" fill="${m}" opacity=".7"/>` + c(450, 520, 120, m, .15) + c(450, 520, 55, m, .9);
      o += `<polygon points="435,526 465,526 800,1400 100,1400" fill="${s}" opacity=".45"/>`;
      for (let i = 0; i < 7; i++) { const t = Math.pow(.66, i), y = 540 + 640 * t; o += c(450 + (i % 2 ? 1 : -1) * 130 * t, y, 130 * t, a, 1 - i * .1); }
      return o; },
    // a tree of circles beside an orderly row of objects
    'order-and-green': ([, , m, a, s]) => { let o = '';
      o += `<rect x="432" y="640" width="36" height="290" fill="${s}"/>`;
      [[450, 520, 170], [320, 620, 110], [580, 620, 110], [360, 450, 90], [545, 440, 95]].forEach(([x, y, r], i) => o += c(x, y, r, m, .35 + i * .08));
      o += `<rect x="90" y="930" width="720" height="18" rx="9" fill="${s}"/>`;
      for (let i = 0; i < 2; i++) { const x = 330 + i * 150; o += `<rect x="${x}" y="1050" width="90" height="190" rx="24" fill="${a}"/><rect x="${x + 25}" y="1010" width="40" height="44" rx="8" fill="${a}"/><rect x="${x}" y="1110" width="90" height="50" fill="${m}"/>`; }
      o += line('M200 1270 L700 1270', m, 8, .6, '1 40');
      return o; },
  },
};
