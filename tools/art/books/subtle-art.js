// The Subtle Art of Not Giving a F*ck (Mark Manson, 2016): original flat geometric art, no text.
// Palette: charcoal ink, hot orange, acid lime.
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const ring = (x, y, r, c, w, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
const line = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
module.exports = {
  palette: ['#26262c', '#08080a', '#ff5a1f', '#c6f432', '#55555f'],
  art: {
    // nested loops spiralling inward, with one straight exit
    'feedback-loop': ([, , m, a, s]) => { let o = ''; let d = '';
      for (let i = 0; i <= 400; i++) { const t = i / 400 * Math.PI * 9, R = 340 - i * .75; d += `${i ? 'L' : 'M'}${450 + Math.cos(t) * R} ${760 + Math.sin(t) * R} `; }
      o += line(d, m, 22);
      o += line('M790 760 L790 270', a, 22) + `<polygon points="790,190 850,300 730,300" fill="${a}"/>`;
      o += circ(450, 760, 34, a);
      return o; },
    // many faint doors/paths, one chosen uphill climb
    'struggle': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) o += circ(140 + c * 124, 240 + r * 105, 24, s, .75);
      o += circ(636, 345, 40, a) + ring(636, 345, 66, a, 7);
      let pts = '80,1280'; for (let i = 0; i < 6; i++) pts += ` ${80 + i * 100},${1200 - i * 100} ${180 + i * 100},${1200 - i * 100}`;
      o += `<polygon points="${pts} 780,1280" fill="${m}"/>`;
      o += circ(330, 960, 48, a) + line('M330 885 C350 700 520 520 600 410', a, 7, .6).replace('stroke-width="7"', 'stroke-width="7" stroke-dasharray="4 26"');
      return o; },
    // a block that fell from elsewhere, held up from below
    'responsibility': ([, , m, a, s]) => { let o = '';
      [[0, 260], [70, 330], [140, 400]].forEach(([dx, y]) => o += line(`M${610 + dx} ${y - 90} L${500 + dx} ${y + 40}`, s, 12));
      o += `<rect x="250" y="560" width="400" height="300" rx="28" fill="${m}" transform="rotate(-12 450 710)"/>`;
      o += line('M270 960 L450 1080 L630 885', a, 44) + line('M450 1080 L450 1260', a, 44) + circ(450, 1000, 44, a);
      o += rect(150, 1280, 600, 24, s, 1, 12);
      return o; },
    // one small push starts a row of ever larger rolling circles
    'do-something': ([, , m, a, s]) => { let o = `<polygon points="40,520 860,1150 860,1190 40,560" fill="${s}"/>`;
      const y = x => 520 + (x - 40) * 630 / 820;
      [[100, 24], [190, 40], [320, 62], [470, 82], [660, 108]].forEach(([x, r], i) => { const n = Math.hypot(820, 630), cx = x + 630 / n * r, cy = y(x) - 820 / n * r;
        o += circ(cx, cy, r, i ? m : a, i ? .45 + i * .13 : 1); });
      o += `<polygon points="90,330 90,420 160,375" fill="${a}"/>` + rect(40, 1280, 820, 16, s, .8, 8);
      return o; },
  },
};
