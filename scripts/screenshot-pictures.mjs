// The pictures of the example bookmarks in the store screenshots (076): the image each example page
// names for itself (og:image) when scripts/screenshots.mjs answers it, so the tiles show thumbnails as
// for a user with previews on. Every one is drawn here from shapes and gradients, 640x360 (16:9, as a
// tile's picture), on its page's subject, with what matters in the middle (a folder's paper shows the
// middle of it); none is taken from a real site, video or brand (PROJECT_CONTEXT §4).

/** An SVG document 640x360 of `body`, with `defs` (gradients, clips) of its own. */
const svg = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs>${defs}</defs>${body}</svg>`;

/** A linear gradient `id` through `colors`, evenly spaced, from the top down (`diagonal`: from the top left). */
function linear(id, colors, diagonal = false) {
  const stops = colors.map((color, index) => `<stop offset="${index / (colors.length - 1)}" stop-color="${color}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${diagonal ? 1 : 0}" y2="1">${stops}</linearGradient>`;
}

/** A radial gradient `id` from `inner` (where `cx`, `cy` put it in the shape) to `outer`. */
function radial(id, inner, outer, cx = 0.5, cy = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.75"><stop offset="0" stop-color="${inner}"/><stop offset="1" stop-color="${outer}"/></radialGradient>`;
}

/** A soft light `id`: `color` in the middle, fading out to the edge. */
function glow(id, color, opacity) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
}

/** Shapes `make` draws for each item of `list`, one after another. */
const each = (list, make) => list.map(make).join('');

/** Lo-fi music for work: a moon over violet hills at night, a quiet equalizer under it. */
const lofi = svg(
  linear('sky', ['#1e1b4b', '#6d28d9', '#f472b6']) + glow('moon', '#fde68a', 0.5),
  `<rect width="640" height="360" fill="url(#sky)"/>
  <g fill="#ffffff" opacity="0.85">${each(
    [[70, 52, 2], [140, 96, 1.5], [196, 36, 1.2], [250, 90, 1], [408, 84, 1.2], [470, 48, 1.6], [540, 96, 2], [600, 40, 1.2]],
    ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`,
  )}</g>
  <circle cx="320" cy="140" r="120" fill="url(#moon)"/>
  <circle cx="320" cy="140" r="54" fill="#fef3c7"/>
  <path d="M0 262C120 214 220 236 320 258S520 228 640 244V360H0Z" fill="#5b21b6"/>
  <path d="M0 300C140 270 250 296 360 302S560 284 640 294V360H0Z" fill="#2e1065"/>
  <g fill="#f9a8d4">${each([16, 30, 48, 28, 60, 36, 52, 24, 12], (height, index) => `<rect x="${244 + index * 18}" y="${340 - height}" width="8" height="${height}" rx="4"/>`)}</g>`,
);

/** A jazz playlist: a record under a warm light, its arm on it. */
const jazz = svg(
  radial('room', '#1e3a8a', '#020617', 0.5, 0.3) + radial('label', '#fde68a', '#d97706', 0.35, 0.3) + glow('lamp', '#f59e0b', 0.3),
  `<rect width="640" height="360" fill="url(#room)"/>
  <circle cx="110" cy="40" r="220" fill="url(#lamp)"/>
  <circle cx="298" cy="188" r="136" fill="#000000" opacity="0.35"/>
  <circle cx="290" cy="180" r="136" fill="#111118"/>
  <g fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2">${each([124, 110, 96, 82, 68], (r) => `<circle cx="290" cy="180" r="${r}"/>`)}</g>
  <path d="M198 98A126 126 0 0 1 368 76" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="12" stroke-linecap="round"/>
  <circle cx="290" cy="180" r="46" fill="url(#label)"/>
  <circle cx="290" cy="180" r="6" fill="#111118"/>
  <circle cx="540" cy="66" r="18" fill="#94a3b8"/>
  <path d="M540 66L404 228" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/>
  <circle cx="404" cy="228" r="10" fill="#e2e8f0"/>`,
);

/** A handbook: an open book on blue, a ribbon in it, its lines a little like code. */
const handbook = svg(
  linear('desk', ['#2563eb', '#1e3a8a'], true),
  `<rect width="640" height="360" fill="url(#desk)"/>
  <circle cx="560" cy="60" r="150" fill="#3b82f6" opacity="0.35"/>
  <path d="M326 106C276 86 210 84 156 96V292C210 280 276 282 326 302Z" fill="#000000" opacity="0.18"/>
  <path d="M320 98C270 78 204 76 150 88V284C204 272 270 274 320 294Z" fill="#eff6ff"/>
  <path d="M320 98C370 78 436 76 490 88V284C436 272 370 274 320 294Z" fill="#dbeafe"/>
  <path d="M320 98V294" stroke="#93c5fd" stroke-width="2"/>
  <g stroke="#93c5fd" stroke-width="8" stroke-linecap="round">${each([110, 92, 116, 70, 104, 84], (length, index) => `<path d="M180 ${128 + index * 24}H${180 + length}"/>`)}</g>
  <g stroke-width="8" stroke-linecap="round">${each(
    [[352, 392, 128, '#2563eb'], [404, 444, 128, '#60a5fa'], [368, 440, 152, '#93c5fd'], [368, 404, 176, '#f59e0b'], [416, 460, 176, '#2563eb'], [384, 444, 200, '#60a5fa'], [368, 424, 224, '#93c5fd'], [352, 376, 248, '#2563eb']],
    ([from, to, y, color]) => `<path d="M${from} ${y}H${to}" stroke="${color}"/>`,
  )}</g>
  <path d="M456 80V150L466 140L476 150V80Z" fill="#f59e0b"/>`,
);

/** A trip to a big city: a snowy mountain and a sun at dusk over a skyline with lit windows. */
const city = svg(
  linear('dusk', ['#6d28d9', '#ec4899', '#fdba74']) + linear('sun', ['#fff7ed', '#fb923c']),
  `<rect width="640" height="360" fill="url(#dusk)"/>
  <circle cx="452" cy="112" r="50" fill="url(#sun)"/>
  <path d="M86 300L276 140Q300 120 324 140L514 300Z" fill="#7e22ce" opacity="0.8"/>
  <path d="M276 140Q300 120 324 140L350 162L334 158L318 170L302 156L286 168L268 158L250 162Z" fill="#fdf4ff"/>
  <g fill="#3b0764">${each(
    [[0, 46, 64], [42, 34, 96], [74, 50, 58], [120, 28, 118], [146, 54, 78], [198, 38, 56], [234, 32, 92], [264, 58, 64], [320, 26, 108], [344, 48, 72], [390, 36, 90], [424, 56, 60], [478, 30, 102], [506, 50, 68], [554, 34, 86], [586, 54, 62]],
    ([x, width, height]) => `<rect x="${x}" y="${360 - height}" width="${width}" height="${height}"/>`,
  )}</g>
  <g fill="#fde68a" opacity="0.8">${each(
    [[52, 280], [60, 300], [128, 260], [134, 284], [160, 300], [240, 290], [330, 270], [336, 300], [398, 290], [486, 276], [492, 300], [560, 296]],
    ([x, y]) => `<rect x="${x}" y="${y}" width="4" height="6"/>`,
  )}</g>`,
);

/** Design ideas: bold shapes laid over one another on cream. */
const design = svg(
  '',
  `<rect width="640" height="360" fill="#fdf2e9"/>
  <circle cx="236" cy="176" r="100" fill="#f97316"/>
  <rect x="300" y="92" width="150" height="150" rx="12" fill="#0ea5e9" opacity="0.88"/>
  <path d="M292 304L376 156L460 304Z" fill="#facc15" opacity="0.9"/>
  <path d="M96 304A72 72 0 0 1 240 304Z" fill="#1e3a8a"/>
  <circle cx="500" cy="92" r="20" fill="#ec4899"/>
  <path d="M84 64H190" stroke="#1e3a8a" stroke-width="10" stroke-linecap="round"/>
  <g fill="#1e3a8a" opacity="0.45">${each([0, 1, 2, 3, 4].flatMap((column) => [0, 1, 2].map((row) => [column, row])), ([column, row]) => `<circle cx="${500 + column * 18}" cy="${236 + row * 18}" r="3"/>`)}</g>`,
);

/** A recipe: a plate seen from above, with a fork and a spoon beside it. */
const recipe = svg(
  linear('cloth', ['#fb923c', '#dc2626'], true),
  `<rect width="640" height="360" fill="url(#cloth)"/>
  <circle cx="330" cy="192" r="134" fill="#7f1d1d" opacity="0.25"/>
  <circle cx="320" cy="180" r="134" fill="#fffbeb"/>
  <circle cx="320" cy="180" r="102" fill="#fef3c7"/>
  <ellipse cx="356" cy="146" rx="38" ry="18" fill="#22c55e" transform="rotate(-28 356 146)"/>
  <ellipse cx="350" cy="218" rx="34" ry="16" fill="#16a34a" transform="rotate(24 350 218)"/>
  <circle cx="286" cy="154" r="30" fill="#ef4444"/>
  <circle cx="286" cy="154" r="20" fill="#f87171"/>
  <circle cx="290" cy="214" r="24" fill="#ffffff"/>
  <circle cx="294" cy="210" r="11" fill="#f59e0b"/>
  <circle cx="380" cy="184" r="12" fill="#a3e635"/>
  <circle cx="332" cy="182" r="8" fill="#fb7185"/>
  <g fill="#fff7ed">
    <rect x="150" y="128" width="10" height="150" rx="5"/>
    ${each([140, 152, 164], (x) => `<rect x="${x}" y="70" width="6" height="64" rx="3"/>`)}
    <rect x="140" y="120" width="30" height="16" rx="8"/>
    <ellipse cx="490" cy="98" rx="20" ry="28"/>
    <rect x="485" y="118" width="10" height="160" rx="5"/>
  </g>`,
);

/** A developer's blog: a dark editor window with colored lines of code and a cursor. */
const code = svg(
  linear('night', ['#0f172a', '#134e4a'], true) + glow('screen', '#34d399', 0.25),
  `<rect width="640" height="360" fill="url(#night)"/>
  <circle cx="520" cy="300" r="200" fill="url(#screen)"/>
  <rect x="118" y="58" width="404" height="244" rx="18" fill="#1e293b"/>
  <path d="M118 76A18 18 0 0 1 136 58H504A18 18 0 0 1 522 76V98H118Z" fill="#273449"/>
  <rect x="118" y="58" width="404" height="244" rx="18" fill="none" stroke="#334155" stroke-width="2"/>
  ${each([[144, '#fb7185'], [166, '#fbbf24'], [188, '#4ade80']], ([x, color]) => `<circle cx="${x}" cy="78" r="6" fill="${color}"/>`)}
  <g stroke-width="10" stroke-linecap="round">${each(
    [[152, 196, 130, '#f472b6'], [214, 300, 130, '#e2e8f0'], [176, 232, 160, '#38bdf8'], [250, 384, 160, '#a3e635'], [176, 262, 190, '#94a3b8'], [280, 330, 190, '#fbbf24'], [200, 312, 220, '#a3e635'], [176, 224, 250, '#38bdf8'], [152, 176, 278, '#f472b6']],
    ([from, to, y, color]) => `<path d="M${from} ${y}H${to}" stroke="${color}"/>`,
  )}</g>
  <rect x="192" y="268" width="12" height="20" rx="2" fill="#34d399"/>`,
);

/** The weather: a sun and clouds in a clear sky. */
const weather = svg(
  linear('sky', ['#0369a1', '#38bdf8', '#bae6fd']) + glow('halo', '#fde047', 0.55) + radial('sun', '#fef9c3', '#f59e0b', 0.4, 0.35),
  `<rect width="640" height="360" fill="url(#sky)"/>
  <circle cx="390" cy="128" r="120" fill="url(#halo)"/>
  <circle cx="390" cy="128" r="60" fill="url(#sun)"/>
  <g fill="#ffffff" opacity="0.5">
    <circle cx="96" cy="96" r="16"/><circle cx="118" cy="88" r="20"/><circle cx="140" cy="98" r="14"/>
    <rect x="80" y="96" width="76" height="18" rx="9"/>
  </g>
  <g fill="#ffffff">
    <circle cx="246" cy="214" r="50"/><circle cx="306" cy="190" r="64"/><circle cx="368" cy="218" r="46"/>
    <rect x="196" y="214" width="218" height="52" rx="26"/>
  </g>
  <path d="M210 254H400" stroke="#e0f2fe" stroke-width="20" stroke-linecap="round"/>
  <g fill="#ffffff" opacity="0.7">
    <circle cx="522" cy="262" r="24"/><circle cx="552" cy="250" r="30"/><circle cx="584" cy="266" r="20"/>
    <rect x="498" y="262" width="104" height="26" rx="13"/>
  </g>`,
);

/** A photo gallery: two prints on teal, the front one a landscape. */
const photos = svg(
  linear('lake', ['#2dd4bf', '#0e7490'], true) + linear('sky', ['#bae6fd', '#fef9c3']) + '<clipPath id="shot"><rect x="252" y="88" width="190" height="150"/></clipPath>',
  `<rect width="640" height="360" fill="url(#lake)"/>
  <circle cx="90" cy="300" r="130" fill="#5eead4" opacity="0.25"/>
  <g transform="rotate(-9 300 180)">
    <rect x="186" y="72" width="214" height="224" rx="6" fill="#f0fdfa" opacity="0.9"/>
    <rect x="200" y="86" width="186" height="150" fill="#99f6e4"/>
    <circle cx="250" cy="130" r="20" fill="#5eead4"/>
  </g>
  <g transform="rotate(6 347 187)">
    <rect x="238" y="74" width="218" height="226" rx="6" fill="#ffffff"/>
    <g clip-path="url(#shot)">
      <rect x="252" y="88" width="190" height="150" fill="url(#sky)"/>
      <circle cx="400" cy="126" r="18" fill="#fb923c"/>
      <path d="M252 238L312 158L352 198L382 170L442 238Z" fill="#0f766e"/>
      <path d="M252 238L292 196L332 238Z" fill="#115e59"/>
    </g>
  </g>`,
);

/** A news digest: a page with a masthead, headlines, a picture and columns of text. */
const news = svg(
  linear('desk', ['#334155', '#0f172a'], true) + linear('photo', ['#fda4af', '#6366f1'], true) + '<clipPath id="frame"><rect x="160" y="158" width="150" height="104" rx="6"/></clipPath>',
  `<rect width="640" height="360" fill="url(#desk)"/>
  <rect x="136" y="34" width="368" height="292" rx="12" fill="#f8fafc"/>
  <rect x="160" y="56" width="188" height="18" rx="5" fill="#0f172a"/>
  <circle cx="476" cy="65" r="8" fill="#ef4444"/>
  <rect x="160" y="88" width="320" height="3" fill="#0f172a"/>
  <rect x="160" y="106" width="292" height="14" rx="5" fill="#334155"/>
  <rect x="160" y="128" width="212" height="14" rx="5" fill="#334155"/>
  <g clip-path="url(#frame)">
    <rect x="160" y="158" width="150" height="104" fill="url(#photo)"/>
    <circle cx="198" cy="192" r="16" fill="#fef3c7"/>
    <path d="M160 262V244L204 214L240 240L268 220L310 252V262Z" fill="#312e81" opacity="0.75"/>
  </g>
  <g fill="#94a3b8">${each([154, 140, 154, 120, 150, 134, 96], (width, index) => `<rect x="326" y="${160 + index * 16}" width="${width}" height="7" rx="3.5"/>`)}</g>
  <g fill="#cbd5e1"><rect x="160" y="280" width="320" height="7" rx="3.5"/><rect x="160" y="296" width="248" height="7" rx="3.5"/></g>`,
);

/** A calendar: a month on a card over violet, a few days marked in color. */
const calendar = svg(
  linear('violet', ['#a78bfa', '#5b21b6'], true),
  `<rect width="640" height="360" fill="url(#violet)"/>
  <circle cx="90" cy="300" r="120" fill="#c4b5fd" opacity="0.25"/>
  <rect x="176" y="70" width="300" height="250" rx="20" fill="#000000" opacity="0.15"/>
  <rect x="170" y="62" width="300" height="250" rx="20" fill="#ffffff"/>
  <path d="M170 82A20 20 0 0 1 190 62H450A20 20 0 0 1 470 82V112H170Z" fill="#f43f5e"/>
  ${each([218, 410], (x) => `<rect x="${x}" y="44" width="12" height="36" rx="6" fill="#e2e8f0"/>`)}
  <g fill="#ede9fe">${each([0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3, 4, 5, 6].map((column) => [column, row])), ([column, row]) => `<rect x="${192 + column * 38}" y="${130 + row * 44}" width="28" height="28" rx="7"/>`)}</g>
  ${each([[2, 1, '#fb7185'], [5, 2, '#fbbf24'], [3, 3, '#8b5cf6']], ([column, row, color]) => `<rect x="${192 + column * 38}" y="${130 + row * 44}" width="28" height="28" rx="7" fill="${color}"/>`)}`,
);

/** A map: parks, a river and roads, a dotted way to a pin. */
const ROADS = ['M128 -10C150 110 182 220 164 370', 'M-10 168C180 150 400 130 650 110', 'M404 -10L466 370'];
const RIVER = 'M-20 252C110 202 206 300 330 252S528 136 660 146';
const map = svg(
  '',
  `<rect width="640" height="360" fill="#ecfccb"/>
  <path d="M0 0H220C196 64 120 96 0 100Z" fill="#bbf7d0"/>
  <path d="M460 360C482 288 556 248 640 246V360Z" fill="#bbf7d0"/>
  <ellipse cx="526" cy="78" rx="84" ry="48" fill="#d9f99d"/>
  <path d="${RIVER}" fill="none" stroke="#60a5fa" stroke-width="34" stroke-linecap="round"/>
  <path d="${RIVER}" fill="none" stroke="#bfdbfe" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
  <g fill="none" stroke-linecap="round">
    ${each(ROADS, (road) => `<path d="${road}" stroke="#d4d4d8" stroke-width="20"/>`)}
    ${each(ROADS, (road) => `<path d="${road}" stroke="#ffffff" stroke-width="16"/>`)}
    <path d="${ROADS[2]}" stroke="#fde68a" stroke-width="5"/>
  </g>
  <path d="M164 160C250 150 320 132 418 92" fill="none" stroke="#6366f1" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 14"/>
  <ellipse cx="420" cy="126" rx="16" ry="6" fill="#0f172a" opacity="0.18"/>
  <path d="M420 124C420 124 390 92 390 72A30 30 0 0 1 450 72C450 92 420 124 420 124Z" fill="#ef4444"/>
  <circle cx="420" cy="72" r="11" fill="#ffffff"/>`,
);

/** The picture of each example page, by its address (the bookmarks of scripts/screenshots.mjs, in either language). */
export const PICTURES = new Map([
  ['https://music.example/lofi', lofi],
  ['https://music.example/jazz', jazz],
  ['https://docs.example/ts', handbook],
  ['https://travel.example/tokyo', city],
  ['https://design.example/', design],
  ['https://recipe.example/today', recipe],
  ['https://blog.example/dev', code],
  ['https://weather.example/', weather],
  ['https://photos.example/', photos],
  ['https://news.example/brief', news],
  ['https://calendar.example/', calendar],
  ['https://maps.example/', map],
]);
