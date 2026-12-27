// Stillness Is the Key (Ryan Holiday, 2019): original flat geometric art, no text.
// Palette: slate blue dusk, pale sage, warm sand.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const ring = (x, y, r, c, w, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const line = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
module.exports = {
  palette: ['#31495c', '#0c141b', '#a9d6c2', '#f0c987', '#53758a'],
  art: {
    // jagged noise above, a calm gap, one smooth line and a still dot below
    'slow-down': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) { let d = `M40 ${250 + r * 62}`; for (let x = 80; x <= 860; x += 40) d += ` L${x} ${250 + r * 62 + ((x / 40 + r) % 2 ? -1 : 1) * (38 - r * 6)}`; o += line(d, r % 2 ? m : s, 10, .9 - r * .1); }
      o += line('M80 900 L820 900', a, 8);
      o += circ(450, 830, 70, a) + ring(450, 830, 130, a, 5, .4);
      [1010, 1100, 1190].forEach((y, i) => o += line(`M${200 + i * 70} ${y} L${700 - i * 70} ${y}`, m, 8, .5 - i * .12));
      return o; },
    // a tangled scribble that unwinds into ruled lines on a page
    'journal': ([top, , m, a, s]) => { let o = rect(170, 560, 560, 700, '#f4efe4', .95, 24);
      let d = ''; for (let i = 0; i <= 260; i++) { const t = i / 260 * Math.PI * 14; const R = 150 - i * .2; d += `${i ? 'L' : 'M'}${450 + Math.cos(t) * R + Math.sin(t * 2.7) * 40} ${350 + Math.sin(t * 1.3) * R * .65} `; }
      o += line(d, m, 7, .85) + line('M450 440 C460 520 280 560 270 660', m, 7);
      [660, 750, 840, 930, 1020, 1110].forEach((y, i) => o += line(`M270 ${y} L${i === 5 ? 450 : 630} ${y}`, s, 14));
      o += circ(500, 1110, 18, a);
      return o; },
    // a bowl filled exactly to its brim line, extra drops left outside
    'enough': ([, , m, a, s]) => { let o = circ(450, 420, 120, a, .95) + circ(450, 420, 190, a, .12);
      o += `<path d="M180 800 L720 800 C720 1010 600 1120 450 1120 C300 1120 180 1010 180 800 Z" fill="${m}"/>`;
      o += line('M150 800 L750 800', a, 14) + rect(350, 1130, 200, 40, s, 1, 16) + rect(220, 1200, 460, 14, s, .7, 7);
      [[110, 620], [790, 560], [130, 450], [760, 720]].forEach(([x, y], i) => o += ring(x, y, 24 + (i % 2) * 8, s, 8, .9));
      return o; },
    // a winding path of footsteps past three blocks of bright color
    'walk': ([, , m, a, s]) => { let o = circ(690, 320, 95, a);
      o += rect(110, 420, 150, 150, m, .9, 18) + circ(150, 720, 56, s) + `<polygon points="560,520 680,520 620,620" fill="${m}" opacity=".7"/>`;
      const p = t => [450 + Math.sin(t * Math.PI * 2.2) * 230 * (1 - t * .35), 1260 - t * 720];
      let d = ''; for (let i = 0; i <= 80; i++) { const [x, y] = p(i / 80); d += `${i ? 'L' : 'M'}${x} ${y} `; }
      o += line(d, s, 90, .55);
      for (let i = 0; i < 15; i++) { const t = i / 14, [x, y] = p(t); o += `<ellipse cx="${x + (i % 2 ? 18 : -18)}" cy="${y}" rx="${16 - t * 7}" ry="${26 - t * 12}" fill="${a}"/>`; }
      return o; },
  },
};
