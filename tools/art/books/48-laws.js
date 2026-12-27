// The 48 Laws of Power (Robert Greene, 1998): original flat geometric art, no text.
// Palette: slate teal night, antique gold, vermilion, ivory.
const W = 900, H = 1600;
const circ = (x, y, r, f, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${op}"/>`;
const rect = (x, y, w, h, f, op = 1, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${op}"/>`;
module.exports = {
  palette: ['#1d3033', '#060b0c', '#c9a227', '#e5533d', '#3f5f5c'],
  art: {
    // a great sun with a smaller disc held carefully below its rim
    'law-1': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; o += `<line x1="${450 + Math.cos(t) * 290}" y1="${560 + Math.sin(t) * 290}" x2="${450 + Math.cos(t) * (i % 2 ? 360 : 410)}" y2="${560 + Math.sin(t) * (i % 2 ? 360 : 410)}" stroke="${m}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`; }
      o += circ(450, 560, 250, m) + circ(450, 560, 190, 'none') + `<circle cx="450" cy="560" r="190" fill="none" stroke="#1d3033" stroke-width="6" opacity=".4"/>`;
      o += circ(450, 1130, 80, a);
      o += rect(270, 1215, 360, 28, m, .9, 6) + rect(210, 1265, 480, 28, s, 1, 6) + rect(150, 1315, 600, 285, s, .55);
      return o; },
    // two interlocking shapes, one turning from foe to partner
    'law-2': ([, , m, a, s]) => { let o = '';
      o += circ(330, 660, 220, m, .92) + circ(570, 660, 220, a, .85);
      o += `<path d="M450 475.5 A220 220 0 0 1 450 844.5 A220 220 0 0 1 450 475.5Z" fill="#1d3033" opacity=".75"/>`;
      o += circ(450, 660, 34, m);
      o += `<path d="M170 1110 Q450 1330 730 1110" stroke="${s}" stroke-width="30" fill="none" stroke-linecap="round"/>`;
      o += circ(170, 1110, 46, m) + circ(730, 1110, 46, a);
      return o; },
    // a veil of vertical bands hiding an arrow that points elsewhere
    'law-3': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="150,900 540,900 540,800 780,960 540,1120 540,1020 150,1020" fill="${a}"/>`;
      for (let i = 0; i < 7; i++) o += rect(90 + i * 82, 230 + (i % 2) * 70, 56, 850, i % 2 ? m : s, i % 2 ? .82 : .95, 28);
      o += circ(760, 280, 46, m, .35) + `<circle cx="760" cy="280" r="84" fill="none" stroke="${m}" stroke-width="5" stroke-dasharray="8 16" opacity=".7"/>`;
      return o; },
    // one small dot speaking once amid wide quiet rings
    'law-4': ([, , m, a, s]) => { let o = '';
      [120, 210, 300, 390].forEach((r, i) => o += `<circle cx="450" cy="700" r="${r}" fill="none" stroke="${s}" stroke-width="${14 - i * 3}" opacity="${1 - i * .15}"/>`);
      o += circ(450, 700, 52, m);
      o += rect(250, 1200, 400, 18, m, .8, 9) + circ(700, 1209, 16, a);
      return o; },
    // an open gate in a wall, a single calm figure above, ranks of dots halted below
    'law-5': ([, , m, a, s]) => { let o = '';
      o += rect(100, 520, 700, 460, s);
      for (let i = 0; i < 7; i++) o += rect(100 + i * 108, 470, 52, 55, s);
      o += `<path d="M350 980 L350 750 A100 100 0 0 1 550 750 L550 980Z" fill="${m}"/>`;
      o += circ(450, 395, 36, a) + rect(400, 438, 100, 82, m, .95, 14);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) o += circ(110 + c * 68 + (r % 2) * 20, 1140 + r * 75, 17, a, .85 - r * .15);
      return o; },
    // one blazing disc in a field of dim ones, with spotlight beams
    'law-6': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="80,0 250,0 560,830 340,830" fill="${m}" opacity=".13"/><polygon points="650,0 820,0 560,830 340,830" fill="${m}" opacity=".13"/>`;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = 100 + c * 100 + (r % 2) * 40, y = 420 + r * 110; if (Math.hypot(x - 450, y - 830) > 190) o += circ(x, y, 28, s, .75); }
      for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; o += `<line x1="${450 + Math.cos(t) * 130}" y1="${830 + Math.sin(t) * 130}" x2="${450 + Math.cos(t) * 170}" y2="${830 + Math.sin(t) * 170}" stroke="${m}" stroke-width="10" stroke-linecap="round"/>`; }
      o += circ(450, 830, 105, a) + circ(450, 830, 40, m);
      return o; },
    // many small blocks holding up one crowned block
    'law-7': ([, , m, a, s]) => { let o = '';
      [6, 5, 4, 3, 2].forEach((n, r) => { for (let c = 0; c < n; c++) o += rect(450 - n * 60 + c * 120 + 6, 1240 - r * 120, 108, 108, s, 1 - r * .06, 10); });
      o += rect(390, 640, 120, 108, a, 1, 10);
      o += `<polygon points="370,570 370,450 415,505 450,420 485,505 530,450 530,570" fill="${m}"/>`;
      o += circ(450, 500, 190, m, .07);
      return o; },
    // paths spiralling inward to a still centre with bait
    'law-8': ([, , m, a, s]) => { let o = '';
      let d = 'M450 700'; for (let i = 1; i <= 300; i++) { const t = i / 300 * Math.PI * 6, r = 60 + i * 1.02; d += ` L${450 + Math.cos(t) * r} ${700 + Math.sin(t) * r}`; }
      o += `<path d="${d}" stroke="${s}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += `<polygon points="450,640 505,700 450,760 395,700" fill="${m}"/>` + circ(450, 700, 110, m, .12);
      const t = Math.PI * 6; o += circ(450 + Math.cos(t) * 366, 700 + Math.sin(t) * 366, 44, a);
      o += rect(250, 1240, 400, 16, m, .7, 8) + rect(330, 1285, 240, 16, m, .4, 8);
      return o; },
    // a chisel-struck block shedding dust, silent beside fading speech shapes
    'law-9': ([, , m, a, s]) => { let o = '';
      [[150, 300, 250], [500, 370, 220], [230, 470, 190]].forEach(([x, y, w], i) => o += rect(x, y, w, 66, s, .9 - i * .2, 33));
      o += `<polygon points="270,1280 270,820 370,690 560,690 630,820 630,1280" fill="${m}"/><polygon points="450,690 560,690 630,820 630,1280 450,1280" fill="#1d3033" opacity=".18"/>`;
      o += `<g transform="translate(655 800) rotate(35)"><rect x="0" y="-18" width="200" height="36" rx="8" fill="${a}"/><polygon points="0,-18 -45,0 0,18" fill="${a}"/></g>`;
      for (let i = 0; i < 22; i++) o += circ(640 + (i * 37) % 110, 870 + (i * 53) % 300, 5 + i % 4 * 2, m, .85);
      o += rect(190, 1280, 520, 34, s, 1, 6);
      return o; },
    // one dark core passing its colour outward to neighbouring dots
    'law-10': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 11; r++) for (let c = 0; c < 9; c++) { const x = 90 + c * 90 + (r % 2) * 40 - 20, y = 340 + r * 100, d = Math.hypot(x - 450, y - 840);
        if (d > 130) o += circ(x, y, 30, d < 230 ? a : d < 340 ? '#a9644c' : s, d < 340 ? .95 : .85); }
      o += circ(450, 840, 105, a) + circ(450, 840, 55, '#060b0c');
      o += `<circle cx="450" cy="840" r="420" fill="none" stroke="${m}" stroke-width="6" stroke-dasharray="10 22" opacity=".8"/>`;
      return o; },
    // a tall structure that rests on a single keystone
    'law-11': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) { const t = Math.PI + (i + .5) / 9 * Math.PI, x = 450 + Math.cos(t) * 300, y = 920 + Math.sin(t) * 300;
        o += `<g transform="translate(${x} ${y}) rotate(${t * 180 / Math.PI + 90})"><rect x="-48" y="-55" width="96" height="110" rx="8" fill="${i === 4 ? a : s}"/></g>`; }
      o += rect(102, 940, 96, 340, s) + rect(702, 940, 96, 340, s);
      o += `<polygon points="360,520 360,400 405,455 450,375 495,455 540,400 540,520" fill="${m}"/>`;
      o += rect(70, 1290, 760, 30, m, .85, 8);
      return o; },
    // a gift box, lid ajar, with a hidden shape inside its shadow
    'law-12': ([, , m, a, s]) => { let o = '';
      o += circ(450, 800, 360, m, .07);
      o += rect(240, 760, 420, 430, m) + rect(415, 760, 70, 430, a);
      o += `<polygon points="260,755 640,755 600,690 300,690" fill="#060b0c"/>`;
      o += circ(370, 725, 16, a) + circ(440, 725, 16, a);
      o += `<g transform="rotate(-12 450 610)">${rect(215, 570, 470, 90, m, 1, 10)}${rect(415, 570, 70, 90, a)}<path d="M450 570 C330 420 270 560 450 570 C630 560 570 420 450 570Z" fill="${a}"/></g>`;
      o += rect(180, 1215, 540, 26, s, 1, 6);
      return o; },
    // a balance weighing a heavy present offer against a light old ribbon
    'law-13': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="450,560 510,1220 390,1220" fill="${s}"/>` + rect(290, 1220, 320, 34, s, 1, 8);
      o += `<line x1="170" y1="700" x2="730" y2="480" stroke="${m}" stroke-width="24" stroke-linecap="round"/>` + circ(450, 590, 34, a);
      [[170, 700], [730, 480]].forEach(([x, y]) => o += `<path d="M${x} ${y} L${x - 100} ${y + 250} M${x} ${y} L${x + 100} ${y + 250}" stroke="${m}" stroke-width="6" fill="none"/><path d="M${x - 130} ${y + 250} L${x + 130} ${y + 250} Q${x} ${y + 370} ${x - 130} ${y + 250}Z" fill="${m}"/>`);
      o += circ(170, 890, 55, a) + circ(110, 915, 34, a) + circ(232, 915, 34, a);
      o += `<circle cx="730" cy="700" r="28" fill="none" stroke="${s}" stroke-width="12"/>`;
      return o; },
    // a smiling-round mask held beside one watchful eye
    'law-14': ([, , m, a, s]) => { let o = '';
      o += `<path d="M90 800 Q450 420 810 800 Q450 1180 90 800Z" fill="${s}"/>` + circ(450, 800, 170, m) + circ(450, 800, 78, '#060b0c') + circ(485, 765, 24, m);
      o += `<g transform="rotate(-14 340 1100)"><path d="M160 990 Q340 930 520 990 Q510 1250 340 1300 Q170 1250 160 990Z" fill="${a}"/><path d="M220 1070 q40 -40 80 0 M380 1070 q40 -40 80 0 M260 1170 q80 70 160 0" stroke="#060b0c" stroke-width="18" fill="none" stroke-linecap="round"/></g>`;
      o += `<line x1="500" y1="1220" x2="690" y2="1420" stroke="${m}" stroke-width="20" stroke-linecap="round"/>`;
      return o; },
    // one side swept completely clear: a great disc overtaking the last fragments
    'law-15': ([, , m, a, s]) => { let o = '';
      o += circ(360, 780, 290, m);
      o += `<path d="M360 490 A290 290 0 0 1 360 1070 Q520 780 360 490Z" fill="#1d3033" opacity=".18"/>`;
      [[690, 620, 60], [755, 770, 44], [700, 910, 34], [805, 660, 22], [795, 890, 18], [840, 790, 12]].forEach(([x, y, r]) => o += `<polygon points="${x - r},${y} ${x},${y - r * .8} ${x + r},${y + r * .2} ${x - r * .1},${y + r}" fill="${a}"/>`);
      o += rect(100, 1210, 700, 24, s, 1, 12) + rect(100, 1210, 520, 24, a, 1, 12);
      return o; },
    // a row of dim posts with one empty, glowing place
    'law-16': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 7; i++) if (i !== 3) o += circ(108 + i * 114, 800, 42, s) + rect(66 + i * 114, 860, 84, 260, s, 1, 40);
      o += circ(450, 800, 230, m, .08) + circ(450, 800, 150, m, .1);
      o += `<circle cx="450" cy="800" r="46" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="14 14"/><rect x="404" y="860" width="92" height="260" rx="44" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="18 16"/>`;
      o += circ(450, 420, 70, a) + rect(100, 1140, 700, 22, m, .8, 11);
      return o; },
    // a skewed checkerboard with one piece breaking the pattern on a zigzag
    'law-17': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) o += rect(120 + c * 110, 780 + r * 110, 110, 110, (r + c) % 2 ? s : '#e9e0c4', (r + c) % 2 ? 1 : .85);
      o += `<polyline points="175,1385 395,1165 285,945 615,835 505,520 700,340" fill="none" stroke="${a}" stroke-width="18" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="30 28"/>`;
      o += circ(700, 340, 62, a) + rect(660, 392, 80, 130, a, 1, 30) + circ(285, 1275, 40, m) + circ(615, 1055, 40, m);
      return o; },
    // a walled square with a lone dot inside and a lively crowd outside
    'law-18': ([, , m, a, s]) => { let o = '';
      o += `<rect x="260" y="610" width="380" height="380" rx="12" fill="#060b0c" stroke="${s}" stroke-width="56"/>`;
      for (let i = 0; i < 5; i++) o += rect(232 + i * 95, 540, 56, 50, s);
      o += circ(450, 800, 42, m);
      const pts = [[120, 360], [270, 300], [450, 380], [640, 290], [780, 390], [130, 640], [780, 650], [100, 920], [800, 940], [160, 1180], [330, 1260], [510, 1170], [690, 1270], [790, 1140]];
      pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; if (i < 4 || (i >= 9 && i < 13)) o += `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${m}" stroke-width="4" opacity=".4"/>`; });
      pts.forEach(([x, y], i) => o += circ(x, y, 30, i % 3 ? m : a));
      return o; },
    // many alike round pieces and one that hides sharp points
    'law-19': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) if (!(r === 3 && c === 2)) o += circ(170 + c * 140, 420 + r * 165, 48, s);
      let p = ''; for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, r = i % 2 ? 78 : 170; p += `${450 + Math.cos(t) * r},${915 + Math.sin(t) * r} `; }
      o += `<polygon points="${p}" fill="${a}"/>` + circ(450, 915, 62, m) + circ(450, 915, 24, '#060b0c');
      o += rect(250, 1390, 400, 14, m, .7, 7);
      return o; },
    // one free centre with several threads reaching toward it, none joined
    'law-20': ([, , m, a, s]) => { let o = '';
      o += circ(450, 800, 210, m, .08) + circ(450, 800, 100, m);
      o += `<polygon points="385,665 385,570 418,615 450,545 482,615 515,570 515,665" fill="${m}"/>`;
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2, x = 450 + Math.cos(t) * 340, y = 800 + Math.sin(t) * 430, ex = 450 + Math.cos(t) * 170, ey = 800 + Math.sin(t) * 210;
        o += `<path d="M${x} ${y} Q${(x + ex) / 2 + 60 * Math.sin(t)} ${(y + ey) / 2 - 60 * Math.cos(t)} ${ex} ${ey}" stroke="${i % 2 ? a : s}" stroke-width="12" fill="none" stroke-linecap="round"/>` + circ(x, y, 54, i % 2 ? a : s) + circ(ex, ey, 17, m); }
      return o; },
    // a small plain dot below a large, puffed-up outline that looks the other way
    'law-21': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="380" cy="600" r="250" fill="none" stroke="${s}" stroke-width="34"/>` + circ(300, 540, 62, m) + circ(280, 520, 20, '#060b0c');
      o += circ(620, 1130, 74, a) + circ(645, 1105, 18, m);
      [[560, 930, 26], [505, 850, 18], [465, 790, 12]].forEach(([x, y, r]) => o += `<polygon points="${x},${y - r * 1.4} ${x + r},${y} ${x},${y + r * 1.4} ${x - r},${y}" fill="${m}"/>`);
      o += rect(120, 1240, 660, 22, s, 1, 11);
      return o; },
    // a tall bending reed beside a broken rigid post, under a heavy block
    'law-22': ([, , m, a, s]) => { let o = '';
      o += `<g transform="rotate(8 450 420)">${rect(120, 300, 660, 190, s, 1, 24)}</g>`;
      o += `<path d="M300 1280 C300 940 330 700 640 640" stroke="${m}" stroke-width="42" fill="none" stroke-linecap="round"/>` + circ(660, 637, 46, m);
      o += rect(580, 1030, 70, 250, a) + `<polygon points="580,1030 605,985 625,1035 650,990 650,1030" fill="${a}"/><g transform="rotate(62 700 1210)">${rect(665, 1080, 70, 200, a)}</g>`;
      o += rect(100, 1280, 700, 24, s, 1, 12);
      return o; },
    // five threads gathered into one bright point
    'law-23': ([, , m, a, s]) => { let o = '';
      [110, 280, 450, 620, 790].forEach((x, i) => o += `<polygon points="${x - 34},300 ${x + 34},300 450,1030" fill="${i % 2 ? s : m}" opacity="${i % 2 ? 1 : .85}"/>` + circ(x, 300, 40, i % 2 ? s : m));
      o += circ(450, 1060, 190, a, .15) + circ(450, 1060, 105, a) + circ(450, 1060, 40, m);
      o += rect(250, 1340, 400, 16, m, .7, 8);
      return o; },
    // a domed building with one crooked column waiting to be noticed
    'law-24': ([, , m, a, s]) => { let o = '';
      o += `<path d="M230 650 A220 220 0 0 1 670 650Z" fill="${m}"/>` + rect(435, 350, 30, 90, m) + circ(450, 340, 30, m);
      o += rect(150, 650, 600, 60, s, 1, 8);
      for (let i = 0; i < 5; i++) o += i === 3 ? `<g transform="rotate(11 ${205 + i * 122} 920)">${rect(178 + i * 122, 720, 56, 390, a, 1, 12)}</g>` : rect(178 + i * 122, 710, 56, 420, s, 1, 12);
      o += rect(130, 1130, 640, 44, m, .9, 8) + rect(90, 1185, 720, 44, s, 1, 8);
      o += `<circle cx="571" cy="920" r="130" fill="none" stroke="${m}" stroke-width="6" stroke-dasharray="14 16"/>`;
      return o; },
    // a figure of simple shapes stepping out of its old outline
    'law-25': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="300" cy="520" r="105" fill="none" stroke="${s}" stroke-width="14" stroke-dasharray="24 18"/><path d="M160 1190 Q160 660 300 660 Q440 660 440 1190Z" fill="none" stroke="${s}" stroke-width="14" stroke-dasharray="24 18"/>`;
      o += circ(580, 520, 105, m) + `<path d="M430 1190 Q450 660 580 660 Q730 660 760 1190Z" fill="${a}"/>`;
      o += `<polygon points="495,440 665,440 625,345 535,345" fill="${s}"/>` + rect(465, 432, 230, 24, s, 1, 12);
      o += `<polygon points="580,665 625,730 580,900 535,730" fill="${m}"/>`;
      o += rect(100, 1190, 700, 24, m, .8, 12);
      return o; },
    // a clean bright disc held up while a lower shape catches the dark drops
    'law-26': ([, , m, a, s]) => { let o = '';
      o += circ(450, 470, 200, m, .12) + circ(450, 470, 130, m);
      o += `<line x1="180" y1="760" x2="720" y2="760" stroke="${s}" stroke-width="30" stroke-linecap="round"/>`;
      [[230, 830], [300, 910], [380, 860], [540, 880], [620, 830], [670, 920], [450, 950]].forEach(([x, y], i) => o += `<path d="M${x} ${y - 36} Q${x + 24} ${y + 2} ${x} ${y + 14} Q${x - 24} ${y + 2} ${x} ${y - 36}Z" fill="${a}" opacity="${1 - i % 3 * .15}"/>`);
      o += `<path d="M230 1030 L670 1030 L600 1290 L300 1290Z" fill="${a}"/>` + rect(200, 1005, 500, 36, s, 1, 18);
      return o; },
    // a glowing lantern on a pole with rings of small figures gathered round it
    'law-27': ([, , m, a, s]) => { let o = '';
      o += circ(450, 560, 330, m, .07) + circ(450, 560, 220, m, .12) + rect(438, 640, 24, 600, s) + circ(450, 560, 115, m) + circ(450, 560, 48, '#f3ead0');
      [[5, 1020, 210, 26], [9, 1150, 330, 28], [13, 1300, 400, 30]].forEach(([n, y, w, r], k) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 450 - w + t * 2 * w, yy = y - Math.sin(t * Math.PI) * -60; if (Math.abs(x - 450) > 30) o += circ(x, yy, r, k === 0 ? a : s) ; } });
      return o; },
    // a bold arrow driving straight through a row of hesitant bars
    'law-28': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 5; i++) { const x = 250 + i * 110; o += rect(x, 330, 46, 420, s, .95, 23) + rect(x, 940, 46, 420, s, .95, 23); }
      o += `<polygon points="60,805 600,805 600,720 840,847 600,975 600,890 60,890" fill="${a}"/>`;
      o += circ(120, 847, 75, m);
      return o; },
    // a stepped path that runs all the way to a flag
    'law-29': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 6; i++) o += rect(110 + i * 115, 1260 - i * 130, 110, 100 + i * 130, s, .55 + i * .08, 8);
      let pts = []; for (let i = 0; i < 6; i++) pts.push(`${165 + i * 115},${1215 - i * 130}`);
      o += `<polyline points="${pts.join(' ')}" fill="none" stroke="${m}" stroke-width="12" stroke-dasharray="6 24" stroke-linecap="round"/>`;
      o += rect(735, 380, 14, 230, m) + `<polygon points="749,380 860,425 749,470" fill="${a}"/>` + circ(165, 1215, 30, a);
      return o; },
    // a smooth bright curve above, a tangle of gears hidden below a line
    'law-30': ([, , m, a, s]) => { let o = '';
      o += `<path d="M90 700 C260 300 640 300 810 700" fill="none" stroke="${m}" stroke-width="34" stroke-linecap="round"/>` + circ(450, 400, 58, a);
      o += rect(60, 880, 780, 22, m, .9, 11);
      [[300, 1110, 130, 12], [545, 1210, 100, 10], [640, 1030, 70, 8]].forEach(([x, y, r, n]) => { for (let i = 0; i < n; i++) { const t = i / n * 360; o += `<rect x="${x - 17}" y="${y - r - 26}" width="34" height="40" rx="6" fill="${s}" transform="rotate(${t} ${x} ${y})"/>`; } o += circ(x, y, r, s) + circ(x, y, r * .35, '#060b0c'); });
      return o; },
    // three open doors that all lead to the same room
    'law-31': ([, , m, a, s]) => { let o = '';
      [180, 450, 720].forEach((x, i) => { o += `<path d="M${x - 100} 760 L${x - 100} 480 A100 100 0 0 1 ${x + 100} 480 L${x + 100} 760Z" fill="${s}"/><path d="M${x - 70} 760 L${x - 70} 490 A70 70 0 0 1 ${x + 70} 490 L${x + 70} 760Z" fill="${m}" opacity=".9"/>`;
        o += `<path d="M${x} 780 Q${x} 1000 450 1120" fill="none" stroke="${m}" stroke-width="12" stroke-linecap="round"/>`; });
      o += circ(450, 1220, 130, a) + circ(450, 1220, 55, '#060b0c') + circ(450, 260, 40, m);
      return o; },
    // a golden bubble floating above a plain grey stone
    'law-32': ([, , m, a, s]) => { let o = '';
      o += circ(450, 620, 290, m, .2) + `<circle cx="450" cy="620" r="290" fill="none" stroke="${m}" stroke-width="12"/>`;
      o += `<polygon points="450,450 590,620 450,790 310,620" fill="${m}"/><polygon points="450,450 590,620 450,620" fill="#f3ead0"/>`;
      o += `<path d="M300 480 Q340 400 420 375" fill="none" stroke="#f3ead0" stroke-width="18" stroke-linecap="round"/>`;
      [[700, 950, 45], [240, 990, 28], [640, 1060, 18]].forEach(([x, y, r]) => o += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${m}" stroke-width="7"/>`);
      o += `<polygon points="300,1340 350,1190 500,1160 610,1240 590,1340" fill="${s}"/>` + rect(150, 1340, 600, 22, a, 1, 11);
      return o; },
    // a small keyhole-shaped soft spot found in a smooth shield
    'law-33': ([, , m, a, s]) => { let o = '';
      o += `<path d="M170 420 L730 420 L730 830 Q710 1110 450 1260 Q190 1110 170 830Z" fill="${s}"/>`;
      o += circ(450, 760, 190, m, .12) + circ(450, 710, 78, a) + `<polygon points="415,750 485,750 525,920 375,920" fill="${a}"/>`;
      o += `<g transform="rotate(-38 450 760)">${rect(510, 742, 330, 36, m, 1, 18)}${rect(560, 770, 30, 60, m)}${rect(620, 770, 30, 44, m)}<circle cx="870" cy="760" r="62" fill="none" stroke="${m}" stroke-width="30"/></g>`;
      return o; },
    // a simple seat raised on steps under a tall crown of light
    'law-34': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="450,120 640,1000 260,1000" fill="${m}" opacity=".1"/>`;
      o += `<polygon points="330,480 330,330 390,405 450,290 510,405 570,330 570,480" fill="${m}"/>`;
      o += rect(320, 580, 260, 440, a, 1, 110) + rect(270, 880, 360, 80, m, 1, 14) + rect(290, 960, 44, 130, m) + rect(566, 960, 44, 130, m);
      [0, 1, 2].forEach(i => o += rect(220 - i * 75, 1090 + i * 80, 460 + i * 150, 80, s, 1 - i * .22, 6));
      return o; },
    // an hourglass beside a pendulum caught at its highest point
    'law-35': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="200,560 560,560 395,880 365,880" fill="${s}"/><polygon points="365,880 395,880 560,1200 200,1200" fill="${s}"/>`;
      o += `<polygon points="290,690 470,690 395,850 365,850" fill="${m}"/><polygon points="380,1050 530,1200 230,1200" fill="${m}"/>` + rect(373, 870, 14, 220, m);
      o += rect(160, 520, 440, 40, m, 1, 12) + rect(160, 1200, 440, 40, m, 1, 12);
      o += `<line x1="620" y1="300" x2="780" y2="800" stroke="${s}" stroke-width="12"/>` + circ(620, 300, 24, m) + circ(780, 800, 62, a);
      o += `<path d="M460 800 A525 525 0 0 0 780 800" fill="none" stroke="${a}" stroke-width="7" stroke-dasharray="14 20" opacity=".7"/>`;
      return o; },
    // a figure turned away while a small buzzing dot fades behind
    'law-36': ([, , m, a, s]) => { let o = '';
      o += circ(620, 640, 250, m, .1) + circ(620, 640, 130, m);
      o += circ(400, 850, 88, s) + `<path d="M250 1240 Q270 960 400 960 Q530 960 550 1240Z" fill="${s}"/>`;
      [[210, 700, 30, 1], [145, 610, 21, .7], [120, 500, 14, .45], [140, 410, 8, .25]].forEach(([x, y, r, op]) => o += circ(x, y, r, a, op));
      o += rect(100, 1240, 700, 22, m, .8, 11);
      return o; },
    // a crescent moon over a staged arch in black and ivory
    'law-37': ([, , m, a, s]) => { let o = '';
      o += `<path d="M130 1240 L130 720 A320 320 0 0 1 770 720 L770 1240 L680 1240 L680 720 A230 230 0 0 0 220 720 L220 1240Z" fill="${s}"/>`;
      o += `<path d="M520 500 A190 190 0 1 0 520 860 A150 150 0 1 1 520 500Z" fill="#e9e0c4"/>`;
      for (let i = 0; i < 8; i++) o += rect(130 + i * 80, 1240, 80, 70, i % 2 ? '#e9e0c4' : '#060b0c');
      o += `<polygon points="130,300 220,330 130,520" fill="${a}"/><polygon points="770,300 680,330 770,520" fill="${a}"/>`;
      [[260, 400, 12], [450, 300, 16], [650, 420, 10]].forEach(([x, y, r]) => o += circ(x, y, r, m));
      return o; },
    // rows of matching pieces, one quietly holding a different colour inside
    'law-38': ([, , m, a, s]) => { let o = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const x = 170 + c * 140, y = 430 + r * 165;
        o += circ(x, y, 54, s);
        if (r === 3 && c === 2) o += circ(x, y, 100, m, .15) + circ(x, y, 22, a); }
      o += rect(100, 1350, 700, 20, m, .8, 10);
      return o; },
    // ripples spreading through dark water around a struck point, a fish drawn up
    'law-39': ([, , m, a, s]) => { let o = '';
      [90, 180, 270, 360].forEach((r, i) => o += `<ellipse cx="450" cy="760" rx="${r}" ry="${r * .55}" fill="none" stroke="${s}" stroke-width="${18 - i * 3}" opacity="${1 - i * .16}"/>`);
      o += circ(450, 760, 46, a);
      [[260, 380, -20], [640, 430, 12], [450, 300, 0]].forEach(([x, y, r]) => o += `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 7}" y="${y}" width="14" height="110" rx="7" fill="${a}" opacity=".7"/></g>`);
      o += `<g transform="translate(450 1160)"><ellipse cx="0" cy="0" rx="140" ry="66" fill="${m}"/><polygon points="115,0 215,-72 215,72" fill="${m}"/><circle cx="-80" cy="-14" r="13" fill="#060b0c"/></g>`;
      return o; },
    // a shining coin on a hook, the line leading away out of sight
    'law-40': ([, , m, a, s]) => { let o = '';
      o += `<line x1="450" y1="0" x2="450" y2="560" stroke="${s}" stroke-width="9"/>`;
      o += circ(450, 840, 330, m, .08) + circ(450, 840, 230, m) + `<circle cx="450" cy="840" r="180" fill="none" stroke="#1d3033" stroke-width="12" opacity=".45"/>`;
      o += `<polygon points="450,730 530,840 450,950 370,840" fill="#1d3033" opacity=".5"/>`;
      o += `<path d="M450 560 L450 1120 C450 1260 640 1260 640 1110 L600 1150" fill="none" stroke="${a}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += rect(200, 1320, 500, 20, s, 1, 10);
      return o; },
    // a small new path leaving the line of large old footprints
    'law-41': ([, , m, a, s]) => { let o = '';
      [[250, 1330], [350, 1140], [250, 950], [350, 760], [250, 570], [350, 380]].forEach(([x, y], i) => o += `<ellipse cx="${x}" cy="${y}" rx="55" ry="85" fill="${s}" opacity="${1 - i * .09}"/>`);
      [[470, 1130], [545, 1010], [600, 885], [660, 765], [700, 635], [750, 515]].forEach(([x, y]) => o += `<g transform="rotate(30 ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="25" ry="43" fill="${m}"/></g>`);
      o += circ(790, 360, 110, a, .18) + circ(790, 360, 55, a);
      return o; },
    // one figure removed from a cluster, the others drifting apart
    'law-42': ([, , m, a, s]) => { let o = '';
      o += `<circle cx="450" cy="820" r="105" fill="none" stroke="${a}" stroke-width="9" stroke-dasharray="18 20"/>`;
      for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2, r = i % 2 ? 250 : 360; o += circ(450 + Math.cos(t) * r, 820 + Math.sin(t) * r, i % 2 ? 40 : 30, m, i % 2 ? .95 : .65); }
      o += circ(720, 300, 76, a) + `<path d="M485 715 Q540 430 660 345" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round" opacity=".7"/>`;
      o += rect(150, 1300, 600, 20, s, 1, 10);
      return o; },
    // a warm heart shape inside seven loosening rings
    'law-43': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 7; i++) { const r = 160 + i * 40; o += `<circle cx="450" cy="780" r="${r}" fill="none" stroke="${s}" stroke-width="14" stroke-dasharray="${r * 5.2} ${r * 1.1}" transform="rotate(${i * 51} 450 780)" opacity="${1 - i * .08}"/>`; }
      o += `<path d="M450 880 C300 790 310 660 390 660 C430 660 450 695 450 715 C450 695 470 660 510 660 C590 660 600 790 450 880Z" fill="${a}"/>`;
      o += rect(250, 1280, 400, 18, m, .85, 9);
      return o; },
    // two facing shapes mirrored across a tall glass line
    'law-44': ([, , m, a, s]) => { let o = '';
      o += rect(438, 240, 24, 1100, s, 1, 12);
      const half = (f, op) => circ(250, 620, 90, f, op) + `<polygon points="130,1080 250,740 370,1080" fill="${f}" opacity="${op}"/>`;
      o += half(m, 1) + `<g transform="translate(900 0) scale(-1 1)">${half(a, .9)}</g>`;
      o += `<path d="M250 500 Q450 330 650 500" fill="none" stroke="${m}" stroke-width="9" stroke-dasharray="4 24" stroke-linecap="round"/>`;
      o += `<g opacity=".3"><g transform="translate(0 1750) scale(1 -.6)">${half(m, 1)}<g transform="translate(900 0) scale(-1 1)">${half(a, 1)}</g></g></g>`;
      return o; },
    // a staircase of small even steps climbing toward a new shape, old columns kept beneath
    'law-45': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 6; i++) o += rect(110 + i * 115, 1000 - i * 90, 105, 90 + i * 90, i % 2 ? s : m, i % 2 ? 1 : .9, 8);
      o += `<polygon points="737,300 807,420 667,420" fill="${a}"/>` + circ(737, 385, 130, a, .14);
      for (let i = 0; i < 5; i++) o += rect(150 + i * 140, 1130, 50, 250, s, .9, 6);
      o += rect(110, 1090, 690, 34, m, .85, 6) + rect(110, 1385, 690, 34, m, .85, 6);
      return o; },
    // a near perfect disc with one deliberate notch, watched from the dark
    'law-46': ([, , m, a, s]) => { let o = '';
      o += circ(450, 680, 390, m, .08) + `<path d="M450 680 L678 420 A346 346 0 1 1 560 352 Z" fill="${m}"/>`;
      o += circ(450, 680, 210, 'none') + `<circle cx="450" cy="680" r="210" fill="none" stroke="#1d3033" stroke-width="8" opacity=".35"/>`;
      o += circ(668, 340, 26, a);
      [[170, 1200], [450, 1290], [730, 1200]].forEach(([x, y]) => o += `<path d="M${x - 70} ${y} Q${x} ${y - 55} ${x + 70} ${y} Q${x} ${y + 55} ${x - 70} ${y}Z" fill="${s}"/>` + circ(x, y, 17, a));
      return o; },
    // an arrow stopping exactly at a line, with a drop beyond it
    'law-47': ([, , m, a, s]) => { let o = '';
      o += `<polygon points="0,1060 640,1060 640,1600 0,1600" fill="${s}" opacity=".8"/>`;
      o += `<polygon points="640,1060 900,1330 900,1600 640,1600" fill="#060b0c"/>`;
      o += rect(626, 560, 14, 500, a, 1, 7) + `<polygon points="640,560 780,615 640,670" fill="${a}"/>`;
      o += `<polygon points="90,870 420,870 420,800 590,925 420,1050 420,980 90,980" fill="${m}"/>`;
      for (let i = 0; i < 4; i++) o += circ(690 + i * 45, 960 + i * i * 34, 20 - i * 3, m, .5 - i * .1);
      o += circ(300, 380, 110, m, .9) + circ(300, 380, 170, m, .1);
      return o; },
    // flowing water-like bands slipping around a rigid square
    'law-48': ([, , m, a, s]) => { let o = '';
      for (let i = 0; i < 9; i++) { const x = 90 + i * 90, k = (i - 4), b = k === 0 ? 250 : Math.sign(k) * (270 - Math.abs(k) * 35);
        if (k === 0) { o += `<path d="M450 0 C450 300 190 500 190 760 C190 1040 450 1220 450 1600" fill="none" stroke="${m}" stroke-width="22" opacity=".85"/>`; continue; }
        o += `<path d="M${x} 0 C${x} 380 ${x + b} 520 ${x + b} 760 C${x + b} 1000 ${x} 1180 ${x} 1600" fill="none" stroke="${i % 2 ? s : m}" stroke-width="${30 - Math.abs(k) * 4}" opacity="${.95 - Math.abs(k) * .1}"/>`; }
      o += `<rect x="370" y="680" width="160" height="160" fill="${a}"/>`;
      return o; },
  },
};
