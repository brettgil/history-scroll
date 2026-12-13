// Good to Great (Jim Collins, 2001): original flat geometric art, no text.
const W = 900, H = 1600;
module.exports = {
  palette: ['#2e0d12', '#0c0305', '#e0545f', '#f4d6a0', '#6b1f28'],
  art: {
    // Five steps rising; the highest step is lit, the small circle on it stays modest.
    'level-5': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 5; i++) { const x = 110 + i * 136, h = 160 + i * 150;
        o += `<rect x="${x}" y="${1300 - h}" width="136" height="${h}" fill="${i === 4 ? a : (i % 2 ? m : s)}" opacity="${i === 4 ? 0.95 : 0.55 + i * 0.08}"/>`; }
      o += `<circle cx="722" cy="500" r="30" fill="${m}"/>`;
      o += `<circle cx="722" cy="500" r="80" fill="none" stroke="${a}" stroke-width="3" opacity=".35"/>`;
      o += `<rect x="0" y="1300" width="${W}" height="300" fill="${s}" opacity=".45"/>`;
      return o; },
    // A bus seen from the side: every window seat filled before the road ahead is chosen.
    'first-who': ([, , m, a, s]) => { let o = '';
      o += `<rect x="0" y="1060" width="${W}" height="540" fill="${s}" opacity=".4"/>`;
      for (let i = 0; i < 6; i++) o += `<rect x="${40 + i * 160}" y="1150" width="90" height="12" rx="6" fill="${a}" opacity=".5"/>`;
      o += `<rect x="90" y="620" width="720" height="380" rx="50" fill="${m}"/>`;
      o += `<rect x="90" y="900" width="720" height="34" fill="${s}" opacity=".7"/>`;
      for (let i = 0; i < 5; i++) { const x = 130 + i * 128;
        o += `<rect x="${x}" y="670" width="104" height="150" rx="16" fill="${s}"/>`;
        o += `<circle cx="${x + 52}" cy="735" r="30" fill="${a}" opacity="${0.95}"/><rect x="${x + 22}" y="770" width="60" height="50" rx="20" fill="${a}" opacity=".95"/>`; }
      o += `<rect x="770" y="670" width="22" height="150" rx="8" fill="${a}" opacity=".6"/>`;
      o += `<circle cx="250" cy="1010" r="70" fill="${s}"/><circle cx="250" cy="1010" r="30" fill="${a}"/>`;
      o += `<circle cx="660" cy="1010" r="70" fill="${s}"/><circle cx="660" cy="1010" r="30" fill="${a}"/>`;
      return o; },
    // Dark bars in the foreground, a far-off dawn behind them.
    'stockdale': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="450" cy="980" r="210" fill="${a}" opacity=".92"/><circle cx="450" cy="980" r="330" fill="${a}" opacity=".1"/>`;
      o += `<rect x="0" y="980" width="${W}" height="620" fill="${s}"/>`;
      o += `<line x1="0" y1="980" x2="${W}" y2="980" stroke="${m}" stroke-width="4"/>`;
      for (let i = 0; i < 4; i++) o += `<rect x="0" y="${1020 + i * 60}" width="${W}" height="${16 - i * 3}" fill="${m}" opacity="${0.5 - i * 0.1}"/>`;
      for (let i = 0; i < 7; i++) o += `<rect x="${55 + i * 128}" y="0" width="28" height="${H}" fill="#0c0305" opacity=".88"/>`;
      o += `<rect x="0" y="300" width="${W}" height="26" fill="#0c0305" opacity=".88"/>`;
      return o; },
    // Three overlapping circles (the hedgehog concept) above a heavy flywheel in motion.
    'hedgehog-flywheel': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="370" cy="420" r="170" fill="${m}" opacity=".45"/><circle cx="530" cy="420" r="170" fill="${m}" opacity=".45"/><circle cx="450" cy="560" r="170" fill="${m}" opacity=".45"/>`;
      o += `<circle cx="450" cy="468" r="42" fill="${a}"/>`;
      const cx = 450, cy = 1150, R = 230;
      o += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${s}" stroke-width="56"/>`;
      for (let i = 0; i < 8; i++) { const t = i / 8 * 2 * Math.PI; o += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(t) * R}" y2="${cy + Math.sin(t) * R}" stroke="${s}" stroke-width="18"/>`; }
      o += `<circle cx="${cx}" cy="${cy}" r="48" fill="${a}"/>`;
      for (let i = 0; i < 4; i++) { const r = R + 70 + i * 26, a0 = -2.6 + i * 0.12, a1 = -1.0;
        o += `<path d="M${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}" fill="none" stroke="${a}" stroke-width="${8 - i * 1.6}" stroke-linecap="round" opacity="${0.8 - i * 0.17}"/>`; }
      return o; },
  },
};
