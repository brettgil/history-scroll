// How to Decide (Annie Duke, 2020): original flat geometric art, no text.
const W = 900, H = 1600;
module.exports = {
  palette: ['#2a1030', '#0b040d', '#d16ba5', '#7fe0c8', '#5a2560'],
  art: {
    // One choice, many possible futures: only one branch happened, the others stay dashed.
    'resulting': ([, , m, a, s]) => { let o = ''; const x0 = 450, y0 = 1300;
      const ends = [[150, 520, 0.18], [330, 420, 0.32], [570, 420, 0.32], [750, 520, 0.18]];
      ends.forEach(([x, y, p], i) => { const real = i === 0;
        o += `<path d="M${x0} ${y0} C${x0} ${y0 - 300}, ${x} ${y + 360}, ${x} ${y}" fill="none" stroke="${real ? m : a}" stroke-width="${real ? 14 : 8}" ${real ? '' : 'stroke-dasharray="4 22" stroke-linecap="round"'} opacity="${real ? 1 : 0.7}"/>`;
        o += `<circle cx="${x}" cy="${y}" r="${30 + p * 160}" fill="${real ? m : 'none'}" stroke="${real ? m : a}" stroke-width="6" opacity="${real ? 1 : 0.65}"/>`; });
      o += `<circle cx="${x0}" cy="${y0}" r="46" fill="${a}"/><circle cx="${x0}" cy="${y0}" r="90" fill="${a}" opacity=".12"/>`;
      return o; },
    // A decision tree whose branch widths stand for probabilities, ending in pie wedges.
    'probabilities': ([, , m, a, s]) => { let o = '';
      const root = [450, 1320], kids = [[230, 900, 26], [670, 900, 12]];
      const leaves = [[120, 520, 0.75], [330, 520, 0.25], [580, 520, 0.4], [780, 520, 0.6]];
      kids.forEach(([x, y, w], k) => { o += `<line x1="${root[0]}" y1="${root[1]}" x2="${x}" y2="${y}" stroke="${m}" stroke-width="${w}" stroke-linecap="round"/>`;
        [leaves[k * 2], leaves[k * 2 + 1]].forEach(([lx, ly, p]) => { o += `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${m}" stroke-width="${4 + p * 22}" stroke-linecap="round" opacity=".85"/>`; });
        o += `<circle cx="${x}" cy="${y}" r="26" fill="${s}" stroke="${m}" stroke-width="6"/>`; });
      leaves.forEach(([x, y, p]) => { const r = 70, a1 = -Math.PI / 2 + p * 2 * Math.PI, big = p > 0.5 ? 1 : 0;
        o += `<circle cx="${x}" cy="${y - 20}" r="${r}" fill="${s}"/>`;
        o += `<path d="M${x} ${y - 20} L${x} ${y - 20 - r} A${r} ${r} 0 ${big} 1 ${x + Math.cos(a1) * r} ${y - 20 + Math.sin(a1) * r} Z" fill="${a}"/>`; });
      o += `<rect x="${root[0] - 40}" y="${root[1] - 40}" width="80" height="80" rx="12" fill="${a}"/>`;
      return o; },
    // Two near-identical options and a coin spinning above them.
    'happiness-test': ([, , m, a, s]) => { let o = '';
      o += `<rect x="130" y="980" width="270" height="270" rx="40" fill="${m}" opacity=".9"/>`;
      o += `<rect x="500" y="980" width="270" height="270" rx="40" fill="${m}" opacity=".82"/>`;
      o += `<circle cx="265" cy="1115" r="60" fill="${s}"/><circle cx="635" cy="1115" r="62" fill="${s}"/>`;
      o += `<path d="M265 960 Q450 520 635 960" fill="none" stroke="${a}" stroke-width="5" stroke-dasharray="6 20" stroke-linecap="round" opacity=".7"/>`;
      o += `<ellipse cx="450" cy="610" rx="92" ry="34" fill="${a}" transform="rotate(-18 450 610)"/>`;
      o += `<ellipse cx="450" cy="604" rx="92" ry="34" fill="none" stroke="${s}" stroke-width="6" transform="rotate(-18 450 604)" opacity=".6"/>`;
      for (let i = 0; i < 3; i++) o += `<circle cx="450" cy="610" r="${150 + i * 55}" fill="none" stroke="${a}" stroke-width="3" opacity="${0.3 - i * 0.08}"/>`;
      return o; },
    // A single lit window seen up close, against a large field of similar cases.
    'outside-view': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 16; r++) for (let c = 0; c < 11; c++) { const x = 90 + c * 72, y = 250 + r * 72;
        const late = (r * 11 + c) % 5 < 3;
        o += `<circle cx="${x}" cy="${y}" r="20" fill="${late ? m : s}" opacity="${late ? 0.55 : 0.8}"/>`; }
      o += `<rect x="300" y="620" width="300" height="380" rx="24" fill="#0b040d" opacity=".85"/>`;
      o += `<rect x="330" y="650" width="240" height="320" rx="14" fill="${a}" opacity=".95"/>`;
      o += `<line x1="450" y1="650" x2="450" y2="970" stroke="#0b040d" stroke-width="10" opacity=".5"/>`;
      o += `<line x1="330" y1="810" x2="570" y2="810" stroke="#0b040d" stroke-width="10" opacity=".5"/>`;
      return o; },
  },
};
