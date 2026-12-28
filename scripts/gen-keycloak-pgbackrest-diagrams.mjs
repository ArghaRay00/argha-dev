// Diagrams for the Keycloak sign-in post and the pgBackRest backup post.
// Plain SVG: straight lines, rounded boxes, one sans font and one mono font.
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'blog');

const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const C = {
  bg: '#ffffff', frame: '#e3e5e8', ink: '#1f2328', muted: '#5f6772', line: '#3d444d', band: '#f6f7f9',
  blue: { fill: '#e8f1ff', stroke: '#3b6fd4', text: '#1f4fa8' },
  amber: { fill: '#fff4d9', stroke: '#c98a00', text: '#8a5f00' },
  green: { fill: '#e4f6e9', stroke: '#2f9e55', text: '#1f7a3f' },
  red: { fill: '#fde9e9', stroke: '#d64545', text: '#b02a2a' },
  grey: { fill: '#ffffff', stroke: '#b6bcc4', text: '#5f6772' },
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function text(x, y, s, { size = 15, color = C.ink, anchor = 'start', weight = 400, mono = false } = {}) {
  return `<text x="${x}" y="${y}" font-family="${mono ? MONO : SANS}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${esc(s)}</text>\n`;
}
// One line made of parts: [text, {mono, weight, color}] pairs.
function rich(x, y, parts, { size = 14, anchor = 'middle' } = {}) {
  const spans = parts.map(([s, o = {}]) =>
    `<tspan font-family="${o.mono ? MONO : SANS}" font-weight="${o.weight ?? 400}" fill="${o.color ?? C.ink}" xml:space="preserve">${esc(s)}</tspan>`).join('');
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${spans}</text>\n`;
}
function box(x, y, w, h, tone, { r = 8, sw = 1.5, dash = false } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${tone.fill}" stroke="${tone.stroke}" stroke-width="${sw}"${dash ? ' stroke-dasharray="5 4"' : ''}/>\n`;
}
function seg(x1, y1, x2, y2, { color = C.line, sw = 1.5, dash = false, arrow = false } = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}"${dash ? ' stroke-dasharray="6 5"' : ''}${arrow ? ` marker-end="url(#arrow-${color.slice(1)})"` : ''}/>\n`;
}
function badge(x, y, n) {
  return `<circle cx="${x}" cy="${y}" r="11" fill="${C.ink}"/>\n` + text(x, y + 4.5, n, { size: 12, color: '#ffffff', anchor: 'middle', weight: 700 });
}
function wrap(W, H, title, subtitle, body) {
  const markers = [C.line, C.green.stroke].map(col =>
    `<marker id="arrow-${col.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${col}"/></marker>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${markers}</defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.frame}"/>
${text(32, 42, title, { size: 20, weight: 700 })}${text(32, 66, subtitle, { size: 14, color: C.muted })}${body}</svg>
`;
}

// =============================================================
// Keycloak 1: the sign-in sequence
// =============================================================
function buildSignInFlow() {
  const W = 920, H = 720;
  const APP = 200, KC = 490, API = 780;
  let b = '';

  const bands = [
    { y: 178, h: 170, label: 'LOG IN' },
    { y: 358, h: 122, label: 'GET TOKENS' },
    { y: 490, h: 200, label: 'CALL THE API' },
  ];
  for (const bd of bands) {
    b += `<rect x="24" y="${bd.y}" width="${W - 48}" height="${bd.h}" rx="8" fill="${C.band}"/>\n`;
    b += text(38, bd.y + 22, bd.label, { size: 11, color: C.muted, weight: 700 });
  }
  for (const x of [APP, KC, API]) b += seg(x, 150, x, 690, { color: '#aab1ba', sw: 1.2, dash: true });

  const heads = [
    { x: APP, tone: C.amber, name: 'shop-web', sub: 'web application' },
    { x: KC, tone: C.blue, name: 'Keycloak', sub: 'realm: shop' },
    { x: API, tone: C.green, name: 'orders-api', sub: 'API' },
  ];
  for (const h of heads) {
    b += box(h.x - 95, 92, 190, 58, h.tone);
    b += text(h.x, 117, h.name, { size: 16, weight: 700, anchor: 'middle', mono: h.name !== 'Keycloak' });
    b += text(h.x, 137, h.sub, { size: 12.5, color: C.muted, anchor: 'middle' });
  }

  const msg = (n, from, to, y, parts, { dash = false, labelX } = {}) => {
    const dir = to > from ? 1 : -1;
    let o = seg(from + dir * 24, y, to - dir * 2, y, { dash, arrow: true });
    o += badge(from + dir * 12, y, n);
    o += rich(labelX ?? Math.min(from, to) + 36, y - 10, parts, { anchor: 'start' });
    return o;
  };
  const m = { mono: true, weight: 600 };

  b += msg(1, APP, KC, 228, [['GET /auth', m], ['  with code_challenge']]);
  b += box(KC - 120, 248, 240, 34, C.grey, { r: 6 });
  b += text(KC, 270, 'User logs in on the Keycloak page', { size: 13, anchor: 'middle', color: C.muted });
  b += msg(2, KC, APP, 322, [['redirect to '], ['/callback?code=…', m]], { dash: true });

  b += msg(3, APP, KC, 402, [['POST /token', m], ['  with code and code_verifier']]);
  b += msg(4, KC, APP, 456, [['access token, refresh token, ID token']], { dash: true });

  b += msg(5, APP, API, 540, [['GET /orders', m], ['  with the access token']] );
  b += msg(6, API, KC, 598, [['GET /certs', m], ['  public keys, cached']], { dash: true });
  b += msg(7, API, APP, 660, [['200 OK', m], ['  the orders']], { dash: true });

  return wrap(W, H, 'Keycloak sign-in with the authorization code flow and PKCE',
    'A shop application signs a user in and calls its orders API. Solid arrows are requests, dashed arrows are responses.', b);
}

// =============================================================
// Keycloak 2: the aud check
// =============================================================
function buildAudCheck() {
  const W = 920, H = 440;
  let b = '';
  const row = (y, tone, heading, lines, status, verdict, note) => {
    let o = '';
    o += text(40, y - 10, heading, { size: 13, color: C.muted, weight: 600 });
    o += box(40, y, 400, 104, C.grey);
    lines.forEach((ln, i) => { o += rich(60, y + 30 + i * 24, ln, { anchor: 'start', size: 14 }); });
    o += seg(440, y + 52, 618, y + 52, { arrow: true });
    o += text(529, y + 42, 'GET /orders', { size: 13, anchor: 'middle', mono: true, weight: 600 });
    o += box(620, y + 18, 150, 68, C.green);
    o += text(695, y + 48, 'orders-api', { size: 15, weight: 700, anchor: 'middle', mono: true });
    o += text(695, y + 68, 'API', { size: 12.5, color: C.muted, anchor: 'middle' });
    o += box(790, y + 36, 98, 32, tone, { r: 16 });
    o += text(839, y + 57, status, { size: 13, weight: 700, anchor: 'middle', color: tone.text });
    o += text(40, y + 126, note, { size: 13, color: tone.text, weight: 600 });
    return o;
  };
  const k = { mono: true, color: C.muted }, v = { mono: true, weight: 700 };
  b += row(116, C.red, 'ACCESS TOKEN ON A FRESH SETUP',
    [[['"aud": ', k], ['"account"', v]], [['"azp": ', k], ['"shop-web"', { mono: true }]], [['"iss": ', k], ['".../realms/shop"', { mono: true }]]],
    '401 rejected', '', 'orders-api is not in aud, so the API rejects the token.');
  b += row(286, C.green, 'ACCESS TOKEN AFTER AN AUDIENCE MAPPER',
    [[['"aud": ', k], ['["account", "orders-api"]', v]], [['"azp": ', k], ['"shop-web"', { mono: true }]], [['"iss": ', k], ['".../realms/shop"', { mono: true }]]],
    '200 accepted', '', 'orders-api is in aud, so the API accepts the token.');
  return wrap(W, H, 'The audience check on a fresh setup',
    'The API accepts a token only if its own name is in aud. Signature, iss and exp pass in both cases.', b);
}

// =============================================================
// pgBackRest 1: which backups a Thursday restore reads
// =============================================================
function buildBackupTypes() {
  const W = 920, H = 560;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const xs = [150, 310, 470, 630, 790];
  const BW = 116, BH = 54;
  let b = '';

  // legend
  b += box(650, 28, 16, 16, C.green, { r: 4 }); b += text(674, 41, 'read by the restore', { size: 12.5, color: C.muted });
  b += box(650, 52, 16, 16, C.grey, { r: 4 }); b += text(674, 65, 'not read', { size: 12.5, color: C.muted });

  days.forEach((d, i) => { b += text(xs[i], 112, d, { size: 13, color: C.muted, anchor: 'middle', weight: 600 }); });
  for (const x of xs) b += seg(x, 122, x, 520, { color: '#e3e5e8', sw: 1, dash: true });

  const backup = (x, y, kind, read) => {
    const tone = read ? C.green : C.grey;
    return box(x - BW / 2, y, BW, BH, tone) + text(x, y + 33, kind, { size: 15, weight: 700, anchor: 'middle', color: read ? C.green.text : C.muted });
  };

  // Schedule A
  const ya = 170;
  b += `<rect x="24" y="${ya - 40}" width="${W - 48}" height="176" rx="8" fill="${C.band}"/>\n`;
  b += text(40, ya - 16, 'SCHEDULE A: FULL ON SUNDAY, DIFFERENTIAL ON THE OTHER DAYS', { size: 11.5, color: C.muted, weight: 700 });
  xs.forEach((x, i) => { b += backup(x, ya, i === 0 ? 'full' : 'differential', i === 0 || i === 4); });
  const bus = ya + BH + 26;
  xs.slice(1).forEach(x => { b += seg(x, ya + BH, x, bus); });
  b += seg(xs[4], bus, xs[0], bus);
  b += seg(xs[0], bus, xs[0], ya + BH + 3, { arrow: true });
  b += text(xs[0] + 16, bus + 22, 'Each differential depends on the full backup only.', { size: 13, color: C.muted });
  b += text(W - 40, bus + 22, 'Thursday restore reads 2 backups', { size: 14, weight: 700, anchor: 'end', color: C.green.text });

  // Schedule B
  const yb = 376;
  b += `<rect x="24" y="${yb - 40}" width="${W - 48}" height="150" rx="8" fill="${C.band}"/>\n`;
  b += text(40, yb - 16, 'SCHEDULE B: FULL ON SUNDAY, INCREMENTAL ON THE OTHER DAYS', { size: 11.5, color: C.muted, weight: 700 });
  xs.forEach((x, i) => {
    b += backup(x, yb, i === 0 ? 'full' : 'incremental', true);
    if (i > 0) b += seg(x - BW / 2, yb + BH / 2, xs[i - 1] + BW / 2 + 3, yb + BH / 2, { arrow: true });
  });
  b += text(xs[0] - BW / 2, yb + BH + 30, 'Each incremental depends on the backup before it.', { size: 13, color: C.muted });
  b += text(W - 40, yb + BH + 30, 'Thursday restore reads 5 backups', { size: 14, weight: 700, anchor: 'end', color: C.green.text });

  return wrap(W, H, 'A restore on Thursday: the backups it reads',
    'An arrow points from a backup to the backup it depends on.', b);
}

// =============================================================
// pgBackRest 2: point-in-time restore
// =============================================================
function buildPitr() {
  const W = 920, H = 350;
  const Y = 200, X0 = 216, STEP = 44, SW = 38, SH = 30, N = 14, CUT = 9;
  const targetX = X0 + CUT * STEP - 3, dropX = X0 + CUT * STEP + SW / 2 + 6;
  let b = '';

  b += box(40, Y - 34, 150, 68, C.blue);
  b += text(115, Y - 4, 'Full backup', { size: 15, weight: 700, anchor: 'middle', color: C.blue.text });
  b += text(115, Y + 16, '01:00', { size: 13, anchor: 'middle', color: C.muted, mono: true });

  for (let i = 0; i < N; i++) {
    const done = i < CUT;
    b += box(X0 + i * STEP, Y - SH / 2, SW, SH, done ? C.green : C.grey, { r: 5, dash: !done });
  }
  b += text(X0, Y - 30, 'WAL files in the archive', { size: 12.5, color: C.muted, weight: 600 });

  // markers
  b += seg(targetX, 116, targetX, Y + 34, { color: C.green.stroke, sw: 2 });
  b += text(targetX - 8, 112, 'Restore target', { size: 13.5, weight: 700, anchor: 'end', color: C.green.text });
  b += text(targetX - 8, 130, '10:31', { size: 13, anchor: 'end', color: C.green.text, mono: true });
  b += seg(dropX, 116, dropX, Y + 20, { color: C.red.stroke, sw: 2 });
  b += text(dropX + 8, 112, 'DROP TABLE orders', { size: 13.5, weight: 700, color: C.red.text, mono: true });
  b += text(dropX + 8, 130, '10:32', { size: 13, color: C.red.text, mono: true });

  // steps under the timeline
  const bracket = (x1, x2, y, color) => seg(x1, y, x2, y, { color }) + seg(x1, y - 6, x1, y, { color }) + seg(x2, y - 6, x2, y, { color });
  const by = Y + 58;
  b += bracket(40, 190, by, C.blue.stroke);
  b += badge(52, by + 26, 1); b += text(70, by + 31, 'Restore the backup', { size: 13.5 });
  b += bracket(X0, targetX - 3, by, C.green.stroke);
  b += badge(X0 + 12, by + 26, 2); b += text(X0 + 30, by + 31, 'Replay WAL up to the target', { size: 13.5 });
  b += badge(X0 + 12, by + 56, 3); b += text(X0 + 30, by + 61, 'Promote: the server accepts writes again', { size: 13.5 });
  b += bracket(targetX + 6, X0 + N * STEP - 6, by, C.grey.stroke);
  b += text(targetX + 10, by + 31, 'Not replayed', { size: 13.5, color: C.muted });

  return wrap(W, H, 'Point-in-time restore',
    'The orders table was dropped at 10:32. The restore stops one minute before.', b);
}

const files = {
  'keycloak-sign-in-flow.svg': buildSignInFlow(),
  'keycloak-aud-check.svg': buildAudCheck(),
  'pgbackrest-backup-types.svg': buildBackupTypes(),
  'pgbackrest-point-in-time.svg': buildPitr(),
};
for (const [name, svg] of Object.entries(files)) writeFileSync(resolve(outDir, name), svg);
console.log('wrote', Object.keys(files).length, 'SVGs to', outDir);
