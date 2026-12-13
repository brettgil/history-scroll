// Mindset (Carol S. Dweck, 2006): original flat geometric art, no text.
module.exports = {
  palette: ['#2e0f14', '#0c0405', '#e35d4f', '#7fe3c4', '#6b2230'],
  art: {
    // a closed, fixed box beside a sequence of circles that keeps growing
    'fixed-growth': ([, , m, a, s]) => { let o = '';
      o += `<rect x="110" y="1060" width="170" height="170" rx="8" fill="${s}"/><rect x="140" y="1090" width="110" height="110" rx="6" fill="${m}" opacity=".5"/>`;
      const c = [[380, 1150, 34], [480, 1020, 50], [590, 860, 70], [700, 650, 95]];
      c.forEach(([x, y, r], i) => o += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i === 3 ? a : m}" opacity="${0.55 + i * 0.15}"/>`);
      o += `<path d="M380 1150 Q470 1100 480 1020 T590 860 T700 650" stroke="${a}" stroke-width="5" fill="none" opacity=".5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
      o += `<circle cx="700" cy="650" r="150" fill="none" stroke="${a}" stroke-width="3" opacity=".3"/>`;
      o += `<rect x="0" y="1300" width="900" height="300" fill="${s}" opacity=".35"/>`;
      return o; },
    // warm rays of praise falling on a staircase being climbed
    'praise': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) { const t = -0.1 + i * 0.16; o += `<line x1="${170 + Math.cos(t) * 110}" y1="${330 + Math.sin(t) * 110}" x2="${170 + Math.cos(t) * 520}" y2="${330 + Math.sin(t) * 520}" stroke="${m}" stroke-width="6" stroke-linecap="round" opacity=".35"/>`; }
      o += `<circle cx="170" cy="330" r="80" fill="${m}"/>`;
      for (let i = 0; i < 6; i++) o += `<rect x="${180 + i * 100}" y="${1260 - i * 90}" width="100" height="${90 + i * 90}" fill="${i % 2 ? s : m}" opacity="${0.55 + i * 0.07}"/>`;
      o += `<circle cx="630" cy="770" r="34" fill="${a}"/><rect x="0" y="1350" width="900" height="250" fill="${s}" opacity=".5"/>`;
      return o; },
    // stepping stones toward a goal: the last few are still outlines (not yet)
    'not-yet': ([, , m, a, s]) => { let o = '';
      const pts = [[170, 1330], [300, 1200], [400, 1060], [470, 910], [520, 770], [560, 640], [590, 520], [610, 410]];
      pts.forEach(([x, y], i) => { const rx = 90 - i * 8, ry = 30 - i * 2.5;
        o += i < 4 ? `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${m}" opacity="${0.95 - i * 0.08}"/>`
                   : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${m}" stroke-width="4" stroke-dasharray="10 9" opacity=".7"/>`; });
      o += `<circle cx="640" cy="250" r="70" fill="${a}"/><circle cx="640" cy="250" r="120" fill="${a}" opacity=".12"/>`;
      o += `<circle cx="470" cy="870" r="18" fill="${a}"/>`;
      return o; },
    // a path that dips (the setback) and then climbs higher than before
    'failure-feedback': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 6; i++) o += `<line x1="80" y1="${380 + i * 180}" x2="820" y2="${380 + i * 180}" stroke="${s}" stroke-width="2" opacity=".6"/>`;
      const d = 'M80 900 L230 820 L330 1180 L450 1050 L560 760 L680 620 L820 380';
      o += `<path d="${d} L820 1400 L80 1400 Z" fill="${s}" opacity=".45"/>`;
      o += `<path d="${d}" stroke="${m}" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
      o += `<circle cx="330" cy="1180" r="36" fill="none" stroke="${a}" stroke-width="8"/><circle cx="330" cy="1180" r="10" fill="${a}"/>`;
      o += `<circle cx="820" cy="380" r="30" fill="${a}"/>`;
      return o; },
  },
};
