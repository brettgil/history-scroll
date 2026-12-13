// Thinking, Fast and Slow (Daniel Kahneman, 2011): original flat geometric art, no text.
const W = 900, H = 1600;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
module.exports = {
  palette: ['#1c1238', '#07040f', '#8f7cf0', '#ff6f91', '#3b2d6e'],
  art: {
    // System 1 (small, fast, streaking) and System 2 (large, slow, layered)
    'system-1-2': ([, , m, a, s]) => { let o = '';
      for (let i = 9; i > 0; i--) o += `<circle cx="360" cy="1000" r="${i * 32}" fill="${i % 2 ? s : m}" opacity="${0.25 + (9 - i) * 0.07}"/>`;
      o += `<circle cx="360" cy="1000" r="40" fill="${m}"/>`;
      for (let i = 0; i < 7; i++) o += `<rect x="${120 + i * 40}" y="${438 + i * 18}" width="${380 - i * 30}" height="8" rx="4" fill="${a}" opacity="${0.15 + i * 0.08}"/>`;
      o += `<circle cx="640" cy="500" r="62" fill="${a}"/><circle cx="640" cy="500" r="100" fill="${a}" opacity=".12"/>`;
      return o; },
    // estimates pulled toward an arbitrary marker on a 0-100 scale
    'anchoring': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i <= 20; i++) o += `<rect x="${100 + i * 35}" y="${i % 5 ? 1180 : 1160}" width="5" height="${i % 5 ? 30 : 50}" fill="${s}"/>`;
      o += `<rect x="100" y="1210" width="705" height="5" fill="${s}"/>`;
      const ax = 100 + 0.65 * 700;
      for (let i = 0; i < 34; i++) { const t = rnd(), x0 = 120 + rnd() * 660, y0 = 260 + rnd() * 300, y1 = 640 + t * 420, x1 = ax + (x0 - ax) * (1 - t) * 0.6;
        o += `<path d="M${x0} ${y0} Q${x0} ${(y0 + y1) / 2} ${x1} ${y1}" stroke="${m}" stroke-width="2" fill="none" opacity=".18"/><circle cx="${x1}" cy="${y1}" r="${5 + t * 7}" fill="${m}" opacity="${0.45 + t * 0.5}"/>`; }
      o += `<polygon points="${ax},1150 ${ax - 46},1080 ${ax + 46},1080" fill="${a}"/><circle cx="${ax}" cy="1040" r="38" fill="${a}"/>`;
      return o; },
    // a spotlight shows a few shapes; many more sit unseen in the dark
    'wysiati': ([, , m, a, s]) => { let o = '';
      const hidden = [[150, 1200, 60], [760, 1100, 80], [180, 820, 45], [740, 1380, 55], [300, 1430, 70], [620, 1250, 40], [110, 1020, 35], [800, 860, 40]];
      hidden.forEach(([x, y, r], i) => o += i % 2 ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="10" fill="${s}" opacity=".45"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${s}" opacity=".45"/>`);
      o += `<circle cx="450" cy="230" r="40" fill="${a}"/><polygon points="420,250 480,250 640,1240 260,1240" fill="${a}" opacity=".12"/>
        <ellipse cx="450" cy="1240" rx="190" ry="40" fill="${a}" opacity=".18"/>
        <circle cx="390" cy="1150" r="70" fill="${m}"/><rect x="455" y="1080" width="110" height="110" rx="12" fill="${a}" opacity=".9"/>
        <polygon points="450,940 500,1030 400,1030" fill="${m}" opacity=".8"/>`;
      return o; },
    // one short, confident plan versus the long real durations of similar projects
    'planning-fallacy': ([, , m, a, s]) => { let o = '';
      o += `<rect x="120" y="360" width="190" height="56" rx="28" fill="${a}"/>`;
      o += `<rect x="120" y="360" width="660" height="56" rx="28" fill="none" stroke="${a}" stroke-width="3" stroke-dasharray="14 12" opacity=".5"/>`;
      const L = [520, 610, 660, 560, 700, 640, 590];
      L.forEach((l, i) => o += `<rect x="120" y="${540 + i * 100}" width="${l}" height="44" rx="22" fill="${i % 2 ? m : s}" opacity="${i % 2 ? 0.85 : 0.95}"/>`);
      o += `<rect x="${120 + 640}" y="500" width="4" height="760" fill="${a}" opacity=".6"/><rect x="306" y="320" width="4" height="940" fill="${a}" opacity=".25"/>`;
      return o; },
  },
};
