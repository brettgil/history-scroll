// Revenge of the Tipping Point (Malcolm Gladwell, 2024): original flat geometric art, no text.
// Palette: deep wine, coral red, acid chartreuse, mulberry.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const person = (x, y, f, k = 1, op = 1) => `<g opacity="${op}" transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-70" r="34" fill="${f}"/><path d="M-55 80 L-55 10 Q-55 -28 0 -28 Q55 -28 55 10 L55 80Z" fill="${f}"/></g>`;
module.exports = {
  palette: ['#4d0f33', '#14030d', '#ff5d6c', '#d9ee5c', '#8a2f5c'],
  art: {
    // a canopy of overlapping discs sheltering small figures, one shaft of light
    'overstories': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="520,500 640,500 760,1360 470,1360" fill="${a}" opacity=".2"/>`;
      [[120,330,190,s],[330,260,210,m],[560,300,220,s],[790,350,190,m],[220,480,150,m],[450,440,140,s],[730,500,140,s]].forEach(([x,y,r,f]) => o += circ(x, y, r, f, .9));
      [180, 420, 730].forEach((x, i) => o += rect(x - 14, 520, 28, 840, s, .65));
      [100, 300, 560, 820].forEach((x, i) => o += person(x, 1280, i > 1 ? a : m, 1));
      o += rect(60, 1360, 780, 16, s, 1, 8);
      return o; },
    // one large node radiating many links while others have few
    'superspreaders': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, r = 250 + (i % 3) * 75, x = 450 + Math.cos(t) * r * .95, y = 760 + Math.sin(t) * r * 1.2;
        o += `<line x1="450" y1="760" x2="${x}" y2="${y}" stroke="${a}" stroke-width="5" opacity=".7"/>` + circ(x, y, 24, i % 4 ? m : a); }
      o += circ(450, 760, 150, a, .18) + circ(450, 760, 92, a);
      [[110,240],[780,220],[120,1380],[790,1370]].forEach(([x,y]) => o += `<line x1="${x}" y1="${y}" x2="${x + (x < 450 ? 80 : -80)}" y2="${y + 40}" stroke="${s}" stroke-width="5"/>` + circ(x, y, 22, s) + circ(x + (x < 450 ? 80 : -80), y + 40, 22, s));
      return o; },
    // a grid of figures where a third stand out together
    'magic-third': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) o += person(195 + c * 170, 360 + r * 190, r > 3 ? a : s, .9);
      o += `<line x1="100" y1="1025" x2="800" y2="1025" stroke="${m}" stroke-width="8" stroke-dasharray="22 18"/>`;
      return o; },
    // five small barriers holding back a flood of capsules
    'opioids': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 46; i++) { const x = 100 + (i * 197) % 700, y = 200 + (i * 131) % 720;
        o += `<g transform="rotate(${(i * 47) % 180} ${x} ${y})"><rect x="${x - 38}" y="${y - 16}" width="76" height="32" rx="16" fill="${m}"/><path d="M${x} ${y - 16}h22a16 16 0 0 1 0 32h-22z" fill="${s}"/></g>`; }
      for (let i = 0; i < 5; i++) { const x = 100 + i * 148; o += rect(x, 1010, 108, 140, a, 1, 10); for (let k = 0; k < 3; k++) o += rect(x + 20, 1040 + k * 32, 68, 10, '#14030d', .6, 5); }
      [[260,1290],[640,1330],[470,1440]].forEach(([x,y]) => o += `<rect x="${x - 38}" y="${y - 16}" width="76" height="32" rx="16" fill="${m}" opacity=".5"/>`);
      return o; },
  },
};
