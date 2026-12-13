// Getting Things Done (David Allen, 2001): original flat geometric art, no text.
const W = 900, H = 1600;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
module.exports = {
  palette: ['#1e1636', '#07050f', '#8f7cf0', '#ff9e7a', '#3a2f6b'],
  art: {
    // Scattered thoughts drift down into one open tray.
    'capture': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 46; i++) { const t = rnd(), x = 120 + rnd() * 660, y = 200 + t * 640, r = 8 + rnd() * 20;
        const k = i % 3; const f = i % 9 === 0 ? a : m;
        if (k === 0) o += `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${0.35 + t * 0.55}"/>`;
        else if (k === 1) o += `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" rx="5" fill="${f}" opacity="${0.35 + t * 0.55}" transform="rotate(${rnd() * 60} ${x} ${y})"/>`;
        else o += `<polygon points="${x},${y - r} ${x + r},${y + r} ${x - r},${y + r}" fill="${f}" opacity="${0.35 + t * 0.55}"/>`; }
      o += `<polygon points="150,900 750,900 650,1010 250,1010" fill="${s}" opacity=".9"/>`;
      o += `<rect x="190" y="1010" width="520" height="190" rx="18" fill="${m}"/>`;
      o += `<rect x="230" y="1050" width="440" height="22" rx="11" fill="${a}" opacity=".9"/>`;
      o += `<rect x="230" y="1095" width="300" height="22" rx="11" fill="${s}" opacity=".9"/>`;
      o += `<rect x="230" y="1140" width="370" height="22" rx="11" fill="${s}" opacity=".9"/>`;
      return o; },
    // A clock face with a thin two-minute wedge lit up, and a finished tile beside it.
    'two-minute': ([, , m, a, s]) => { const cx = 450, cy = 700, R = 300; let o = '';
      o += `<circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="${s}" opacity=".45"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${m}" opacity=".25"/>`;
      for (let i = 0; i < 60; i++) { const t = i / 60 * 2 * Math.PI - Math.PI / 2, l = i % 5 ? 18 : 42;
        o += `<line x1="${cx + Math.cos(t) * (R - l)}" y1="${cy + Math.sin(t) * (R - l)}" x2="${cx + Math.cos(t) * (R - 6)}" y2="${cy + Math.sin(t) * (R - 6)}" stroke="${m}" stroke-width="${i % 5 ? 4 : 9}" stroke-linecap="round" opacity=".85"/>`; }
      const a0 = -Math.PI / 2, a1 = a0 + 2 / 60 * 2 * Math.PI;
      o += `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * (R - 50)} ${cy + Math.sin(a0) * (R - 50)} A${R - 50} ${R - 50} 0 0 1 ${cx + Math.cos(a1) * (R - 50)} ${cy + Math.sin(a1) * (R - 50)} Z" fill="${a}"/>`;
      o += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a1) * (R - 70)}" y2="${cy + Math.sin(a1) * (R - 70)}" stroke="${a}" stroke-width="12" stroke-linecap="round"/>`;
      o += `<circle cx="${cx}" cy="${cy}" r="22" fill="${a}"/>`;
      o += `<rect x="300" y="1180" width="300" height="150" rx="26" fill="${m}"/>`;
      o += `<polyline points="385,1255 430,1300 520,1210" fill="none" stroke="${a}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`;
      return o; },
    // A winding path of stepping stones up a hill; only the first stone is lit.
    'next-action': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="0,1600 0,1150 300,700 450,520 600,700 900,1100 900,1600" fill="${s}" opacity=".8"/>`;
      o += `<polygon points="450,520 525,610 375,610" fill="${m}" opacity=".45"/>`;
      o += `<circle cx="450" cy="380" r="54" fill="${m}" opacity=".5"/>`;
      const pts = []; for (let i = 0; i < 12; i++) { const t = i / 11; pts.push([450 + Math.sin(t * 7) * (220 - t * 180), 1450 - t * 840, 70 - t * 50]); }
      pts.forEach(([x, y, r], i) => { o += `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * 0.7}" fill="${i === 0 ? a : m}" opacity="${i === 0 ? 1 : 0.85 - i * 0.05}"/>`; });
      return o; },
    // A still pond: one pebble, rings that settle; seven dots for the week, one lit.
    'weekly-review': ([, , m, a, s]) => { let o = '';
      o += `<rect x="0" y="760" width="${W}" height="840" fill="${s}" opacity=".55"/>`;
      o += `<line x1="0" y1="760" x2="${W}" y2="760" stroke="${m}" stroke-width="3" opacity=".6"/>`;
      for (let i = 1; i <= 7; i++) o += `<ellipse cx="450" cy="1080" rx="${i * 58}" ry="${i * 17}" fill="none" stroke="${m}" stroke-width="${7 - i * 0.7}" opacity="${0.95 - i * 0.11}"/>`;
      o += `<ellipse cx="450" cy="1080" rx="26" ry="9" fill="${a}"/>`;
      o += `<circle cx="450" cy="880" r="16" fill="${a}"/>`;
      for (let i = 0; i < 7; i++) o += `<circle cx="${180 + i * 90}" cy="440" r="${i === 6 ? 34 : 24}" fill="${i === 6 ? a : m}" opacity="${i === 6 ? 1 : 0.55}"/>`;
      o += `<line x1="180" y1="520" x2="720" y2="520" stroke="${m}" stroke-width="4" opacity=".35"/>`;
      return o; },
  },
};
