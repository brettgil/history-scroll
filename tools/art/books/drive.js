// Drive (Daniel H. Pink, 2009): original flat geometric art, no text.
// Palette: deep cobalt-forest, sky azure, tangerine, pale mint.
const W = 900, H = 1600;
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#0b3b2e', '#03110d', '#48b8f0', '#ffa41b', '#1f6b52'],
  art: {
    // a dangling carrot-like wedge on a line, out ahead of a dot whose path narrows to it
    'carrots': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="200,1150 640,620 700,690" fill="${m}" opacity=".16"/>`;
      o += `<path d="M110 330 L690 330 L690 560" stroke="${s}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += `<polygon points="630,570 750,570 690,800" fill="${a}"/><polygon points="690,575 640,500 675,515 690,470 705,515 740,500" fill="${m}"/>`;
      o += circ(200, 1150, 90, m);
      o += rect(120, 1260, 660, 24, s, 1, 12);
      [[330, 1040], [420, 940], [510, 850], [590, 770]].forEach(([x, y], i) => o += circ(x, y, 16 - i * 2, m, .8));
      return o; },
    // four open paths fanning out from one dot, each to its own shape
    'fedex': ([, , m, a, s]) => { let o = '';
      const ends = [[150, 520], [345, 330], [565, 420], [755, 600]];
      ends.forEach(([x, y], i) => o += `<path d="M450 1200 C450 900 ${x} ${y + 380} ${x} ${y}" stroke="${i % 2 ? m : s}" stroke-width="20" fill="none" stroke-linecap="round"/>`);
      o += circ(150, 520, 70, a) + rect(285, 270, 120, 120, m, 1, 18) + `<polygon points="565,340 645,480 485,480" fill="${a}"/>` + `<polygon points="755,520 835,600 755,680 675,600" fill="${m}"/>`;
      o += circ(450, 1200, 95, a) + circ(450, 1200, 160, a, .14);
      return o; },
    // a curve climbing toward a dashed line it approaches but never touches
    'mastery': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 10; i++) { const x = 100 + i * 72, y = 470 + 720 * Math.pow(0.72, i); o += rect(x, y, 52, 1250 - y, s, .45 + i * .05, 10); }
      o += `<line x1="70" y1="430" x2="830" y2="430" stroke="${a}" stroke-width="10" stroke-dasharray="28 20"/>`;
      let d = ''; for (let i = 0; i <= 100; i++) { const t = i / 100 * 9.3; d += `${i ? 'L' : 'M'}${126 + t * 72} ${470 + 720 * Math.pow(0.72, t)} `; }
      o += `<path d="${d}" stroke="${m}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
      const t = 9.3; o += circ(126 + t * 72, 470 + 720 * Math.pow(0.72, t), 34, a);
      return o; },
    // many small dots turned toward one shared bright ring
    'purpose': ([, , m, a, s]) => { let o = '';
      o += circ(450, 620, 300, a, .08) + circ(450, 620, 200, a, .12) + circ(450, 620, 110, a);
      for (let i = 0; i < 11; i++) { const x = 100 + i * 70, y = 1200 + Math.abs(i - 5) * 24;
        const dx = 450 - x, dy = 620 - y, L = Math.hypot(dx, dy);
        o += `<line x1="${x}" y1="${y}" x2="${x + dx / L * (L - 180)}" y2="${y + dy / L * (L - 180)}" stroke="${i % 2 ? m : s}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 30"/>` + circ(x, y, 30, i % 2 ? m : s); }
      return o; },
  },
};
