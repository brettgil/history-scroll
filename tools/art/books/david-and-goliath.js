// David and Goliath (Malcolm Gladwell, 2013): original flat geometric art, no text.
// Palette: dusk steel blue, sand, terracotta, haze blue.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#33475b', '#0b1118', '#e8d3a2', '#d9603b', '#5e7c99'],
  art: {
    // a small stone on a long arc flying toward a very tall block
    'sling': ([, , m, a, s]) => { let o = '';
      o += rect(560, 380, 230, 860, s, 1, 16) + rect(560, 380, 75, 860, '#0b1118', .2);
      o += rect(600, 470, 150, 26, '#0b1118', .7, 13);
      o += `<path d="M210 1110 Q300 420 665 440" fill="none" stroke="${m}" stroke-width="10" stroke-dasharray="6 30" stroke-linecap="round"/>`;
      o += circ(665, 440, 90, a, .2) + circ(665, 440, 42, a);
      o += `<circle cx="210" cy="1110" r="95" fill="none" stroke="${m}" stroke-width="10" opacity=".6"/>` + circ(210, 1185, 46, m);
      o += rect(80, 1240, 740, 22, m, .85, 11);
      return o; },
    // an upside-down U of dots rising, peaking and falling
    'inverted-u': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i <= 10; i++) { const x = 130 + i * 64, h = 620 * (1 - Math.pow((i - 5) / 5.6, 2));
        o += rect(x - 22, 1200 - h, 44, h, i === 5 ? a : s, i === 5 ? 1 : .8, 22) + circ(x, 1200 - h - 58, 24, i === 5 ? a : m); }
      o += rect(80, 1225, 740, 18, m, .85, 9) + circ(450, 520, 92, a, .18);
      return o; },
    // one large fish in a small pond beside a small fish in a great sea
    'pond': ([, , m, a, s]) => { let o = '';
      const fish = (x, y, k, f, op = 1) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op}"><ellipse cx="0" cy="0" rx="100" ry="58" fill="${f}"/><polygon points="80,0 165,-60 165,60" fill="${f}"/><circle cx="-52" cy="-12" r="11" fill="#0b1118"/></g>`;
      o += `<ellipse cx="450" cy="500" rx="240" ry="170" fill="${s}"/>` + fish(430, 500, 1.3, a);
      o += `<path d="M0 850 Q225 790 450 850 T900 850 L900 1600 L0 1600Z" fill="${s}" opacity=".5"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if (!(r === 2 && c === 2)) o += fish(80 + c * 160 + (r % 2) * 50, 960 + r * 130, .55, m, .75);
      o += fish(400, 1220, .34, a);
      return o; },
    // a winding path over blocks climbing to a bright point
    'difficulty': ([, , m, a, s]) => { let o = '';
      [[90, 1140], [250, 1010], [410, 880], [570, 750]].forEach(([x, y], i) => o += rect(x, y, 150, 1300 - y, s, .65 + i * .1, 10));
      o += rect(730, 620, 90, 680, m, .9, 10);
      o += `<path d="M120 1080 Q200 900 325 950 Q430 990 485 820 Q530 680 645 690 Q735 700 775 560" fill="none" stroke="${a}" stroke-width="18" stroke-linecap="round"/>`;
      o += circ(120, 1080, 34, a) + circ(775, 470, 110, m, .13) + circ(775, 470, 58, m);
      return o; },
  },
};
