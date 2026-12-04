(function (root) {
'use strict';
var TW = 64, TH = 32, N = 10, ROAD = [0, 3, 6, 9];
var COL = {
AI: ['#2D8CFF', '#1A5FBF', '#164E9E'], H: ['#FFD38A', '#D9A24F', '#B98334'],
M: ['#22C55E', '#15803D', '#166534'], N: ['#8DBFFF', '#2D7CE0', '#1F62B8'], F: ['#17407F', '#102F5E', '#0C2549'],
R: ['#E0574B', '#A83228', '#8A271F'], G: ['#BFE3FF', '#4E8FD1', '#2F68A6'], S: ['#EFE3C8', '#C9B48C', '#A8936A'],
W: ['#F2F4F8', '#C9D1DE', '#A7B2C3'], T: ['#9FE3E0', '#3A9C9A', '#2A7775'],
B: ['#E6B36E', '#B07A3C', '#8A5E2E'], E: ['#A9C8F0', '#5E86C2', '#40669F'],
C: ['#F4EBD8', '#D8C9A8', '#BBA97F'], P: ['#C9D1DE', '#97A3B6', '#7A879B']
};
var INFO = {
content: 'ИИ-агент пишет посты, статьи и сценарии роликов под вашу аудиторию.',
traffic: 'ИИ-агент приводит людей: hh.ru, Telegram, реклама и соцсети.',
sales: 'ИИ-агент первым пишет клиентам, отвечает и отбирает тех, кому это нужно.',
refs: 'Довольные клиенты приводят новых. Агент напоминает и благодарит.',
meet: 'Здесь работает человек: проводит встречу и договаривается о сделке.',
pay: 'Оплата, счета и учёт: деньги видно сразу.',
core: 'Ваш бизнес. Сюда сходятся заявки, встречи и деньги.'
};
var MSK = { core: 'Москва-Сити', meet: 'Кремль', sales: 'МГУ', content: 'Останкинская телебашня', traffic: 'Казанский вокзал и метро', refs: 'ГУМ', pay: 'Большой театр' };
var DEPTS = [
{ id: 'content', bx: 0, by: 2, label: 'Контент', c: 'AI', h: 66, ly: 0 },
{ id: 'traffic', bx: 0, by: 1, label: 'Трафик', c: 'AI', h: 84, ly: 0 },
{ id: 'sales', bx: 1, by: 0, label: 'Продажи', c: 'AI', h: 96, ly: 0 },
{ id: 'refs', bx: 2, by: 0, label: 'Рефералы', c: 'AI', h: 58, ly: 0 },
{ id: 'meet', bx: 2, by: 1, label: 'Встреча', c: 'H', h: 78, ly: 0 },
{ id: 'pay', bx: 1, by: 2, label: 'Финансы', c: 'M', h: 90, ly: 0 },
{ id: 'core', bx: 1, by: 1, label: 'Ваш бизнес', c: 'N', h: 150, ly: 0, core: true, below: true }
];
var FILL = [[0, 0], [2, 2]];
var ARCS = [['content', 'traffic'], ['traffic', 'sales'], ['refs', 'sales'], ['sales', 'meet'], ['meet', 'pay'], ['pay', 'core']];
var LEAD = { content: '#9CC3F5', traffic: '#5AA9FF', sales: '#FFD38A', refs: '#9CC3F5', meet: '#7DE3A8', pay: '#22C55E', core: null };
var DOOR = {};
DEPTS.forEach(function (d) { DOOR[d.id] = [d.bx + 1, d.by + 1]; });
function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function bfs(a, b) {
if (a[0] === b[0] && a[1] === b[1]) return [];
var q = [[a[0], a[1], null]], seen = {}, k;
seen[a[0] + ',' + a[1]] = 1;
while (q.length) {
var cur = q.shift();
if (cur[0] === b[0] && cur[1] === b[1]) {
var path = [];
while (cur && cur[2]) { path.unshift([cur[0], cur[1]]); cur = cur[2]; }
return path;
}
[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
var x = cur[0] + d[0], y = cur[1] + d[1]; k = x + ',' + y;
if (x < 0 || y < 0 || x > 3 || y > 3 || seen[k]) return;
seen[k] = 1; q.push([x, y, cur]);
});
}
return [];
}
function makeBox(gx, gy, w, d, h, col, rnd, lit) {
var wins = [], cols = Math.max(2, Math.round(w * 3)), rows = Math.max(2, Math.round(h / 12)), i, j, f;
for (f = 0; f < 2; f++) for (i = 0; i < (f ? Math.max(2, Math.round(d * 3)) : cols); i++) for (j = 0; j < rows; j++) {
if (rnd() < lit) wins.push([f, (i + .5) / (f ? Math.max(2, Math.round(d * 3)) : cols), (j + .6) / (rows + .4)]);
}
return { gx: gx, gy: gy, w: w, d: d, h: h, col: col, wins: wins };
}
function build() {
var rnd = rng(7), boxes = [], items = [];
DEPTS.forEach(function (d) {
var gx = 1 + 3 * d.bx, gy = 1 + 3 * d.by, cx = gx + 1, cy = gy + 1;
var fw = d.core ? 1.2 : 1.1, fo = (2 - fw) / 2;
boxes.push({ b: makeBox(gx + fo, gy + fo, fw, fw, d.h, COL[d.c], rnd, d.core ? .6 : .42), d: d });
if (d.core) {
boxes.push({ b: makeBox(gx, gy, 2, 2, 8, COL.F, rnd, 0), d: null });
[[gx + .05, gy + .05], [gx + 1.5, gy + .05], [gx + .05, gy + 1.5], [gx + 1.5, gy + 1.5]].forEach(function (p) {
boxes.push({ b: makeBox(p[0], p[1], .45, .45, 26 + rnd() * 20, COL.F, rnd, .4), d: null });
});
} else {
boxes.push({ b: makeBox(gx + (rnd() < .5 ? .05 : 1.55), gy + (rnd() < .5 ? .05 : 1.55), .4, .4, 16 + rnd() * 16, COL.F, rnd, .35), d: null });
}
});
FILL.forEach(function (f) {
var gx = 1 + 3 * f[0], gy = 1 + 3 * f[1], n = 3 + Math.floor(rnd() * 2), i;
for (i = 0; i < n; i++) {
var w = .6 + rnd() * .5, d = .6 + rnd() * .5;
boxes.push({ b: makeBox(gx + rnd() * (2 - w), gy + rnd() * (2 - d), w, d, 14 + rnd() * 44, COL.F, rnd, .4), d: null });
}
});
return boxes;
}
function buildMoscow() {
var rnd = rng(7), boxes = [];
function add(b, d, kind, extra) {
b.kind = kind || null; b.z = 0;
if (extra) for (var k in extra) b[k] = extra[k];
if (b.z > 0) {
var mx = b.gx + b.w / 2, my = b.gy + b.d / 2, i;
for (i = boxes.length - 1; i >= 0; i--) {
var o = boxes[i].b;
if (!o.z && mx >= o.gx && mx <= o.gx + o.w && my >= o.gy && my <= o.gy + o.d) { b.sk = o.gx + o.w + o.gy + o.d + b.z * .0001; break; }
}
}
boxes.push({ b: b, d: d }); return b;
}
function bx(x, y, w, dd, h, col, lit) { return makeBox(x, y, w, dd, h, col, rnd, lit || 0); }
DEPTS.forEach(function (d) {
var gx = 1 + 3 * d.bx, gy = 1 + 3 * d.by;
if (d.id === 'core') {
add(bx(gx, gy, 2, 2, 6, COL.F), d);
add(bx(gx + .12, gy + .12, .5, .5, 104, COL.G, .5), d, null, { glint: true });
add(bx(gx + .12, gy + 1.36, .52, .52, 128, COL.T, .5), d, null, { glint: true });
add(bx(gx + 1.36, gy + 1.38, .5, .5, 96, COL.G, .5), d, null, { glint: true });
add(bx(gx + 1.32, gy + .14, .52, .52, 150, COL.B, .45), d, 'tent', { th: 14, tc: ['#C08A4C', '#8E6233'] });
var i;
for (i = 0; i < 9; i++) {
var a = i * .8, ox = Math.cos(a) * .1, oy = Math.sin(a) * .1;
add(bx(gx + .2 + ox, gy + .74 + oy, .4, .4, 13, COL.E, .5), d, null, { z: i * 13, glint: i % 2 === 0 });
}
add(bx(gx + .7, gy + .7, .6, .6, 184, COL.G, .6), d, 'spire', { sp: 34, glint: true });
} else if (d.id === 'meet') {
[[0, 0, 2, .16], [0, 0, .16, 2], [0, 1.84, 2, .16], [1.84, 0, .16, 2]].forEach(function (w) {
add(bx(gx + w[0], gy + w[1], w[2], w[3], 16, COL.R), d, 'crenel');
});
[[-.04, -.04], [1.7, -.04], [-.04, 1.7]].forEach(function (c) {
add(bx(gx + c[0], gy + c[1], .38, .38, 30, COL.R), d, 'tent', { th: 24, star: true, ss: .7 });
});
add(bx(gx + .45, gy + .55, .6, .5, 22, COL.W), d, 'domes5');
add(bx(gx + 1.15, gy + .45, .3, .3, 46, COL.W), d, null);
add(bx(gx + 1.19, gy + .49, .22, .22, 20, COL.W), d, 'dome', { z: 46, dc: '#FFD38A', dr: .3 });
var sx = gx + 1.5, sy = gy + 1.5;
add(bx(sx, sy, .56, .56, 40, COL.R, .1), d);
add(bx(sx + .07, sy + .07, .42, .42, 20, COL.R), d, 'clock', { z: 40 });
add(bx(sx + .13, sy + .13, .3, .3, 12, COL.R), d, null, { z: 60 });
add(bx(sx + .17, sy + .17, .22, .22, 1, COL.R), d, 'tent', { z: 72, th: 34, star: true, ss: 1.2 });
} else if (d.id === 'sales') {
add(bx(gx + .05, gy + .72, .55, .56, 24, COL.S, .4), d, 'spire', { sp: 8 });
add(bx(gx + 1.4, gy + .72, .55, .56, 24, COL.S, .4), d, 'spire', { sp: 8 });
add(bx(gx + .72, gy + .05, .56, .55, 24, COL.S, .4), d, 'spire', { sp: 8 });
add(bx(gx + .72, gy + 1.4, .56, .55, 24, COL.S, .4), d, 'spire', { sp: 8 });
add(bx(gx + .55, gy + .55, .9, .9, 40, COL.S, .45), d);
add(bx(gx + .67, gy + .67, .66, .66, 30, COL.S, .45), d, null, { z: 40 });
add(bx(gx + .78, gy + .78, .44, .44, 22, COL.S, .4), d, null, { z: 70 });
add(bx(gx + .87, gy + .87, .26, .26, 14, COL.S, 0), d, 'spire', { z: 92, sp: 44, star: true, gold: true });
} else if (d.id === 'content') {
add(bx(gx + .1, gy + 1.25, 1.2, .55, 16, COL.P, .55), d);
add(bx(gx + .65, gy + .55, .7, .7, 1, COL.W), d, 'needle', { nh: 210 });
} else if (d.id === 'traffic') {
add(bx(gx + .1, gy + 1.05, 1.8, .75, 18, COL.C, .4), d, 'crenel', { light: true });
add(bx(gx + .85, gy + .35, .5, .5, 36, COL.C, .2), d);
add(bx(gx + .92, gy + .42, .36, .36, 18, COL.C), d, 'clock', { z: 36 });
add(bx(gx + .98, gy + .48, .24, .24, 1, COL.C), d, 'tent', { z: 54, th: 26, tc: ['#2F7D5B', '#21573F'], cap: '#FFD38A' });
add(bx(gx + 1.9, gy + 1.9, .08, .08, 26, COL.W), d, 'metro');
} else if (d.id === 'refs') {
add(bx(gx + .1, gy + .45, 1.8, 1.1, 24, COL.C, .5), d, 'arches');
[[.05, .4], [1.65, .4], [.05, 1.3]].forEach(function (c) {
add(bx(gx + c[0], gy + c[1], .3, .3, 32, COL.C), d, 'tent', { th: 16, tc: ['#5E8C7A', '#47705F'] });
});
add(bx(gx + .82, gy + 1.3, .36, .36, 36, COL.C), d, 'tent', { th: 22, tc: ['#5E8C7A', '#47705F'], cap: '#FFD38A' });
} else if (d.id === 'pay') {
add(bx(gx + .3, gy + .2, 1.4, 1.2, 40, COL.C, .35), d);
add(bx(gx + .35, gy + 1.4, 1.3, .42, 34, COL.C), d, 'columns');
}
});
add(bx(1.05, 1.05, 1.5, .4, 54, COL.P, .62), null);
add(bx(1.05, 1.75, .4, 1.1, 40, COL.P, .62), null);
add(bx(1.8, 2.0, .9, .5, 30, COL.P, .62), null);
var hx = 7.35, hy = 7.35;
add(bx(hx + .35, hy + .35, 1.3, 1.3, 12, COL.R), null, 'crenel', { light: true });
add(bx(hx + .78, hy + .78, .44, .44, 34, COL.R), null, 'tent', { z: 12, th: 48, tc: ['#E7C98A', '#B8955A'], cap: '#FFD38A' });
var dc = ['#22C55E', '#FFD38A', '#2D8CFF', '#E0574B', '#F59E0B', '#14B8A6', '#E0574B', '#22C55E'];
for (var k = 0; k < 8; k++) {
var ang = k * Math.PI / 4, rr = k % 2 ? .42 : .48, cx = hx + 1 + Math.cos(ang) * rr - .13, cy = hy + 1 + Math.sin(ang) * rr - .13;
add(bx(cx, cy, .26, .26, k % 2 ? 14 : 24, k % 2 ? COL.W : COL.R), null, 'dome', { z: 12, dc: dc[k], stripe: true, dr: .52 });
}
return boxes;
}
function makeAgents(n, humans, rnd) {
var list = [], i;
function mk(human) {
var route = human ? ['meet', 'pay', 'core'] : (rnd() < .3 ? ['refs', 'sales', 'core'] : ['core', 'content', 'traffic', 'sales']);
var ri = Math.floor(rnd() * route.length), node = DOOR[route[ri]].slice();
return { human: human, route: route, ri: ri, node: node, from: node, path: [], t: 0,
speed: .8 + rnd() * .55, wait: rnd() * 1.4, lane: (rnd() - .5) * .38, lead: LEAD[route[ri]] };
}
for (i = 0; i < n; i++) list.push(mk(false));
for (i = 0; i < humans; i++) list.push(mk(true));
return list;
}
function step(a, dt, rnd) {
if (a.wait > 0) {
a.wait -= dt;
if (a.wait <= 0) {
a.ri = (a.ri + 1) % a.route.length;
a.path = bfs(a.node, DOOR[a.route[a.ri]]);
a.t = 0; a.from = a.node;
if (!a.path.length) a.wait = .4;
}
return;
}
if (!a.path.length) { a.wait = .5 + rnd() * .8; a.lead = LEAD[a.route[a.ri]]; return; }
var to = a.path[0];
a.t += a.speed * dt / 3;
if (a.t >= 1) { a.node = to; a.from = to; a.path.shift(); a.t = 0; if (!a.path.length) { a.wait = .5 + rnd() * .8; a.lead = LEAD[a.route[a.ri]]; } }
}
function mount(canvas, opts) {
opts = opts || {};
var msk = opts.theme === 'moscow', TOP = {}, hover = null, pick = null;
var ctx = canvas.getContext('2d'), boxes = msk ? buildMoscow() : build(), rnd = rng(11), W = 0, H = 0, s = 1, ox = 0, oy = 0, dpr = 1;
DEPTS.forEach(function (d) { TOP[d.id] = msk ? 0 : d.h; });
if (msk) boxes.forEach(function (bx) {
if (!bx.d) return;
var b = bx.b, t = (b.kind === 'needle' ? b.nh * .9 : 0) + (b.z || 0) + b.h + (b.kind === 'tent' ? b.th : 0) + (b.kind === 'spire' && b.star ? b.sp * .5 : 0);
if (t > TOP[bx.d.id]) TOP[bx.d.id] = t;
});
var agents = null, last = 0, running = false, raf = 0, t0 = performance.now(), alpha = opts.alpha == null ? 1 : opts.alpha;
var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
function P(gx, gy, z) { return [ox + (gx - gy) * TW / 2 * s, oy + (gx + gy) * TH / 2 * s - (z || 0) * s]; }
function resize() {
var r = canvas.getBoundingClientRect();
dpr = Math.min(2, root.devicePixelRatio || 1);
W = Math.max(200, r.width); H = Math.max(160, r.height);
canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
var cw = N * TW + (msk ? 170 : 0), ch = N * TH + 150 + (msk ? 50 : 0);
s = Math.min(W * .96 / cw, H * .94 / ch) * (opts.zoom || 1);
if (opts.maxHeightFrac) s = Math.min(s, opts.maxHeightFrac * H / ch);
ox = W / 2;
oy = opts.anchor === 'bottom' ? H - (N * TH + (msk ? 50 : 0)) * s - 6 * s : (H - ch * s) / 2 + 140 * s;
var wide = W >= 700;
if (!agents) agents = makeAgents(wide ? 26 : 14, wide ? 2 : 1, rnd);
draw(0);
}
function diamond(gx, gy, w, d, fill) {
var a = P(gx, gy), b = P(gx + w, gy), c = P(gx + w, gy + d), e = P(gx, gy + d);
ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath();
ctx.fillStyle = fill; ctx.fill();
}
function poly(pts, fill) {
ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function star(x, y, r, fill) {
ctx.beginPath();
for (var i = 0; i < 10; i++) {
var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
}
ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function onion(x, y, r, fill, stripe) {
var cyy = y - r * .55;
ctx.beginPath(); ctx.moveTo(x - r * .55, y);
ctx.bezierCurveTo(x - r * 1.35, cyy, x - r * .9, cyy - r * 1.3, x, cyy - r * 2.1);
ctx.bezierCurveTo(x + r * .9, cyy - r * 1.3, x + r * 1.35, cyy, x + r * .55, y);
ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
if (stripe) {
ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(.8, r * .28);
for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * r * .6 - r, y); ctx.quadraticCurveTo(x + i * r * .6, cyy - r, x + i * r * .6 + r * .4, cyy - r * 2.2); ctx.stroke(); }
ctx.restore();
}
ctx.fillStyle = '#FFD38A'; ctx.fillRect(x - .6 * s, cyy - r * 2.1 - 4 * s, Math.max(1, 1.2 * s), 4 * s);
}
function needle(b) {
var cx = b.gx + b.w / 2, cy = b.gy + b.d / 2, base = P(cx, cy, 0), hh = b.nh;
var w0 = b.w * TW / 2 * s * .55, w1 = 2.2 * s, top = P(cx, cy, hh * .78)[1];
for (var l = -1; l <= 1; l += 2) { ctx.beginPath(); ctx.moveTo(base[0] + l * w0 * 1.6, base[1]); ctx.lineTo(base[0] + l * w0 * .5, base[1] - 22 * s); ctx.lineTo(base[0], base[1] - 22 * s); ctx.closePath(); ctx.fillStyle = '#C9D1DE'; ctx.fill(); }
ctx.beginPath(); ctx.moveTo(base[0] - w0 * .6, base[1] - 18 * s); ctx.lineTo(base[0] - w1, top); ctx.lineTo(base[0] + w1, top); ctx.lineTo(base[0] + w0 * .6, base[1] - 18 * s); ctx.closePath();
var g = ctx.createLinearGradient(base[0] - w0, 0, base[0] + w0, 0); g.addColorStop(0, '#F2F4F8'); g.addColorStop(1, '#A7B2C3'); ctx.fillStyle = g; ctx.fill();
var py = P(cx, cy, hh * .55)[1];
ctx.beginPath(); ctx.ellipse(base[0], py, 7.5 * s, 3.4 * s, 0, 0, 6.3); ctx.fillStyle = '#5B6575'; ctx.fill();
ctx.fillStyle = '#FFE2A8'; for (var q = -2; q <= 2; q++) ctx.fillRect(base[0] + q * 2.6 * s - .6 * s, py - .6 * s, Math.max(1, 1.2 * s), Math.max(1, 1.2 * s));
var at = P(cx, cy, hh)[1], seg = (top - at) / 6;
for (var k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#F2F4F8' : '#E0574B'; ctx.fillRect(base[0] - 1.1 * s, at + k * seg, 2.2 * s, seg + .5); }
}
function drawBox(bx) {
if (bx.b.kind === 'needle') { needle(bx.b); return; }
var b = bx.b, c = b.col, z = b.z || 0, p0 = P(b.gx, b.gy + b.d, z), p1 = P(b.gx + b.w, b.gy + b.d, z), p2 = P(b.gx + b.w, b.gy, z);
var h = b.h * s, zt = z + b.h, act = bx.d && (bx.d === pick || bx.d === hover);
var L = [p0, p1, [p1[0], p1[1] - h], [p0[0], p0[1] - h]], Rf = [p1, p2, [p2[0], p2[1] - h], [p1[0], p1[1] - h]];
var T = [P(b.gx, b.gy, zt), P(b.gx + b.w, b.gy, zt), P(b.gx + b.w, b.gy + b.d, zt), P(b.gx, b.gy + b.d, zt)];
poly(L, c[1]); poly(Rf, c[2]); poly(T, c[0]);
if (act) { poly(L, 'rgba(255,226,168,.2)'); poly(Rf, 'rgba(255,226,168,.2)'); poly(T, 'rgba(255,226,168,.28)'); }
ctx.fillStyle = '#FFE2A8'; ctx.globalAlpha = alpha * .8;
var ws = Math.max(1, 1.5 * s), k, w, pt;
for (k = 0; k < b.wins.length; k++) {
w = b.wins[k];
pt = w[0] === 0 ? P(b.gx + w[1] * b.w, b.gy + b.d, z + w[2] * b.h) : P(b.gx + b.w, b.gy + w[1] * b.d, z + w[2] * b.h);
ctx.fillRect(pt[0] - ws / 2, pt[1] - ws / 2, ws, ws);
}
ctx.globalAlpha = alpha;
if (!b.kind && !b.glint) return;
var cx = b.gx + b.w / 2, cy = b.gy + b.d / 2, top = P(cx, cy, zt);
if (b.glint) { var g0 = P(b.gx + b.w * .3, b.gy + b.d, z), g1 = P(b.gx + b.w * .3, b.gy + b.d, zt); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1, 1.4 * s); ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.stroke(); }
if (b.kind === 'tent') {
var ap = P(cx, cy, zt + b.th), tc = b.tc || ['#2F7D5B', '#21573F'];
poly([T[3], T[2], ap], tc[0]); poly([T[2], T[1], ap], tc[1]);
if (b.star) { var sr = (b.ss || 1); star(ap[0], ap[1] - 5 * s * sr, Math.max(2.4, 5.5 * s * sr), '#FFD38A'); star(ap[0], ap[1] - 5 * s * sr, Math.max(1.6, 4 * s * sr), '#D61F2C'); }
if (b.cap) onion(ap[0], ap[1] + 1 * s, Math.max(2, 4 * s), b.cap, false);
} else if (b.kind === 'dome') {
onion(top[0], top[1] + 1, Math.max(2.4, (b.dr || b.w) * TW / 2 * s * .6), b.dc, b.stripe);
} else if (b.kind === 'domes5') {
[[.5, .5, 1.25], [.18, .2, .8], [.82, .2, .8], [.18, .8, .8], [.82, .8, .8]].forEach(function (q) {
var pp = P(b.gx + q[0] * b.w, b.gy + q[1] * b.d, zt + (q[2] > 1 ? 6 : 2));
if (q[2] > 1) { ctx.fillStyle = '#F2F4F8'; ctx.fillRect(pp[0] - 2.2 * s, pp[1], 4.4 * s, 6 * s); }
onion(pp[0], pp[1], Math.max(1.8, 3.2 * s * q[2]), '#FFD38A', false);
});
} else if (b.kind === 'clock') {
var cp = P(cx, b.gy + b.d, z + b.h * .55), cr = Math.max(2.2, b.w * TW / 2 * s * .42);
ctx.beginPath(); ctx.arc(cp[0], cp[1], cr, 0, 6.3); ctx.fillStyle = '#0B1F3A'; ctx.fill();
ctx.lineWidth = Math.max(.8, .9 * s); ctx.strokeStyle = '#FFD38A'; ctx.stroke();
ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0], cp[1] - cr * .7); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0] + cr * .5, cp[1] + cr * .2); ctx.stroke();
} else if (b.kind === 'crenel') {
var n = Math.max(3, Math.round(Math.max(b.w, b.d) * 9)), along = b.w >= b.d, mz = Math.max(2, 3.2 * s), mw = Math.max(1.4, 2.4 * s);
ctx.fillStyle = b.light ? '#F2C4BE' : c[0];
for (var m = 0; m < n; m++) {
var f = (m + .5) / n, mp = along ? P(b.gx + f * b.w, b.gy + b.d, zt) : P(b.gx + b.w, b.gy + f * b.d, zt);
ctx.beginPath(); ctx.moveTo(mp[0] - mw / 2, mp[1]); ctx.lineTo(mp[0] - mw / 2 - .4 * s, mp[1] - mz); ctx.lineTo(mp[0], mp[1] - mz * .6); ctx.lineTo(mp[0] + mw / 2 + .4 * s, mp[1] - mz); ctx.lineTo(mp[0] + mw / 2, mp[1]); ctx.closePath(); ctx.fill();
}
} else if (b.kind === 'metro') {
var mp = P(cx, cy, zt), mr = Math.max(6, 10 * s);
ctx.beginPath(); ctx.arc(mp[0], mp[1] - mr, mr, 0, 6.3); ctx.fillStyle = '#F2F4F8'; ctx.fill(); ctx.lineWidth = Math.max(1, 1.4 * s); ctx.strokeStyle = '#D61F2C'; ctx.stroke();
ctx.font = '800 ' + (mr * 1.5) + 'px Manrope, "Helvetica Neue", Arial, sans-serif'; ctx.fillStyle = '#D61F2C';
ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('М', mp[0], mp[1] - mr + .5);
} else if (b.kind === 'arches') {
for (var ai = 0; ai < 3; ai++) {
var y0 = b.gy + (ai + .5) / 3 * b.d, a0 = P(b.gx, y0, zt), a1 = P(b.gx + b.w, y0, zt), ar = Math.max(2, b.d / 3 * TH / 2 * s * .9);
ctx.strokeStyle = 'rgba(160,205,240,.95)'; ctx.lineWidth = Math.max(2, ar * .9);
ctx.beginPath(); ctx.moveTo(a0[0], a0[1] - ar * .6); ctx.lineTo(a1[0], a1[1] - ar * .6); ctx.stroke();
}
} else if (b.kind === 'columns') {
var nc = 8, cl;
for (cl = 0; cl < nc; cl++) {
var f0 = (cl + .25) / nc, f1 = (cl + .75) / nc, c0 = P(b.gx + f0 * b.w, b.gy + b.d, z + 2), c1 = P(b.gx + f1 * b.w, b.gy + b.d, z + 2);
poly([c0, c1, [c1[0], c1[1] - (b.h - 8) * s], [c0[0], c0[1] - (b.h - 8) * s]], 'rgba(90,70,40,.45)');
}
var pa = P(b.gx, b.gy + b.d, zt), pb = P(b.gx + b.w, b.gy + b.d, zt), pc = P(b.gx + b.w / 2, b.gy + b.d, zt + 14);
poly([pa, pb, pc], '#E8DCC0');
ctx.fillStyle = '#FFD38A'; ctx.fillRect(pc[0] - 4 * s, pc[1] - 6 * s, 8 * s, 6 * s);
ctx.fillRect(pc[0] - 3 * s, pc[1] - 9 * s, 2 * s, 3 * s); ctx.fillRect(pc[0] + 1 * s, pc[1] - 9 * s, 2 * s, 3 * s);
} else if (b.kind === 'spire') {
var tip = P(cx, cy, zt + b.sp);
ctx.strokeStyle = b.red ? '#E0574B' : '#FFD38A'; ctx.lineWidth = Math.max(1, (b.gold ? 2.4 : 1.6) * s);
ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
if (b.gold) { ctx.beginPath(); ctx.ellipse(top[0], top[1] - (top[1] - tip[1]) * .35, 2.6 * s, 4 * s, 0, 0, 6.3); ctx.fillStyle = '#FFD38A'; ctx.fill(); }
if (b.star) { star(tip[0], tip[1] - 4 * s, Math.max(2.6, 6 * s), '#FFD38A'); star(tip[0], tip[1] - 4 * s, Math.max(1.6, 4.2 * s), '#D61F2C'); }
else { ctx.beginPath(); ctx.arc(tip[0], tip[1], Math.max(1.2, 1.8 * s), 0, 6.3); ctx.fillStyle = '#FFE2A8'; ctx.fill(); }
}
}
function river(time) {
var up = [], dn = [], i, n = 40;
for (i = 0; i <= n; i++) {
var t = i / n, gx = -1.2 + t * (N + 2.4), wob = Math.sin(t * 5.2 + .6) * .35;
up.push(P(gx, N + .45 + wob)); dn.push(P(gx, N + 1.45 + wob));
}
poly(up.concat(dn.reverse()), 'rgba(45,140,255,.34)');
ctx.strokeStyle = 'rgba(191,227,255,.35)'; ctx.lineWidth = 1;
for (i = 0; i < 6; i++) {
var u = ((time * .00004 + i / 6) % 1), a = P(-1.2 + u * (N + 2.4), N + .95 + Math.sin(u * 5.2 + .6) * .35);
ctx.beginPath(); ctx.moveTo(a[0] - 7 * s, a[1] - 3.5 * s); ctx.lineTo(a[0] + 7 * s, a[1] + 3.5 * s); ctx.stroke();
}
var lp = P(N * .62, N + 1.1);
ctx.font = 'italic 600 ' + Math.max(10, Math.min(13, 11 * s * 1.3)) + 'px Manrope, "Helvetica Neue", Arial, sans-serif';
ctx.fillStyle = 'rgba(191,227,255,.85)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText('Москва-река', lp[0], lp[1]);
}
function drawAgent(a) {
var x, y, inside = a.wait > 0, fx = ROAD[a.from[0]], fy = ROAD[a.from[1]];
if (a.path.length) {
var to = a.path[0], tx = ROAD[to[0]], ty = ROAD[to[1]];
x = fx + (tx - fx) * a.t; y = fy + (ty - fy) * a.t;
if (tx !== fx) y += a.lane; else x += a.lane;
} else { x = fx + a.lane * .6; y = fy + a.lane * .6; }
var p = P(x, y, 0), u = Math.max(1.35, s * 1.9);
ctx.globalAlpha = alpha * (inside ? .35 : 1);
ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 3.4 * u, 1.6 * u, 0, 0, 6.3); ctx.fill();
ctx.fillStyle = a.human ? '#FFD38A' : '#7FE3FF';
ctx.fillRect(p[0] - 1.5 * u, p[1] - 6 * u, 3 * u, 6 * u);
ctx.beginPath(); ctx.arc(p[0], p[1] - 8 * u, 2.3 * u, 0, 6.3); ctx.fillStyle = a.human ? '#FFF1D2' : '#EAF9FF'; ctx.fill();
if (a.lead && !inside) { ctx.beginPath(); ctx.arc(p[0], p[1] - 13.5 * u, 1.9 * u, 0, 6.3); ctx.fillStyle = a.lead; ctx.fill(); }
ctx.globalAlpha = alpha;
}
function label(d, time) {
var gx = 1 + 3 * d.bx + 1, gy = 1 + 3 * d.by + 1, p = P(gx, gy, TOP[d.id]), act = d === pick || d === hover;
var fs = Math.max(9.5, Math.min(15, 11.5 * s * 1.3)) * (d.core ? 1.15 : 1);
ctx.font = '700 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif';
var tw = ctx.measureText(d.label).width, pw = tw + fs * 1.1, ph = fs * 1.7, x = p[0] - pw / 2, y = p[1] - ph - (14 + (-d.ly || 0)) * s;
if (d.below || (msk && d.id === 'meet')) { var pb = P(gx, gy, 0); y = pb[1] + 8 * s; p = [pb[0], y + ph]; }
ctx.beginPath();
if (ctx.roundRect) ctx.roundRect(x, y, pw, ph, ph / 2); else ctx.rect(x, y, pw, ph);
ctx.fillStyle = 'rgba(8,18,40,.9)'; ctx.fill();
d._lab = [x, y, pw, ph];
ctx.lineWidth = act ? 2 : 1; ctx.strokeStyle = act ? '#FFD38A' : d.c === 'H' ? '#FFD38A' : d.c === 'M' ? '#22C55E' : d.core ? '#FFD38A' : 'rgba(120,170,255,.65)'; ctx.stroke();
ctx.fillStyle = COL_TEXT; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
ctx.fillText(d.label, p[0], y + ph / 2 + .5);
}
var COL_TEXT = '#F2F6FF';
function core() { return DEPTS[6]; }
function wrap(text, maxW) {
var words = text.split(' '), lines = [], cur = '';
words.forEach(function (w) {
var t = cur ? cur + ' ' + w : w;
if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
});
if (cur) lines.push(cur);
return lines;
}
function card() {
var d = pick || hover, fs = Math.max(11, Math.min(13.5, 11 * s * 1.3));
ctx.textAlign = 'left'; ctx.textBaseline = 'top';
if (!d) {
ctx.font = '600 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif';
var hint = 'Нажмите на квартал, чтобы узнать, что там делают', hw = ctx.measureText(hint).width;
ctx.fillStyle = 'rgba(230,238,252,.8)'; ctx.textAlign = 'right';
if (hw < W - (opts.legend ? 270 : 24)) ctx.fillText(hint, W - 12, H - 12 - fs);
return;
}
var cw = Math.min(260, W - 24), pad = 12, title = d.label + (msk && MSK[d.id] ? ' · ' + MSK[d.id] : '');
ctx.font = '500 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif';
var lines = wrap(INFO[d.id], cw - pad * 2), lh = fs * 1.4, ch = pad * 2 + fs * 1.5 + lines.length * lh;
var lb = d._lab || [W / 2, H / 2, 0, 0], x = lb[0] + lb[2] / 2 - cw / 2, y = lb[1] - ch - 8;
if (y < 6) y = lb[1] + lb[3] + 8;
x = Math.max(8, Math.min(W - cw - 8, x)); y = Math.max(6, Math.min(H - ch - 6, y));
ctx.beginPath();
if (ctx.roundRect) ctx.roundRect(x, y, cw, ch, 12); else ctx.rect(x, y, cw, ch);
ctx.fillStyle = 'rgba(8,18,40,.96)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#FFD38A'; ctx.stroke();
ctx.font = '700 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif'; ctx.fillStyle = '#FFD38A';
ctx.fillText(title, x + pad, y + pad);
ctx.font = '500 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif'; ctx.fillStyle = '#F2F6FF';
lines.forEach(function (l, i) { ctx.fillText(l, x + pad, y + pad + fs * 1.5 + i * lh); });
}
function hit(mx, my) {
var order = DEPTS.slice().sort(function (a, b) { return (b.bx + b.by) - (a.bx + a.by); }), i;
for (i = 0; i < order.length; i++) {
var d = order[i], lb = d._lab;
if (lb && mx >= lb[0] && mx <= lb[0] + lb[2] && my >= lb[1] && my <= lb[1] + lb[3]) return d;
}
for (i = 0; i < order.length; i++) {
var e = order[i], gx = 1 + 3 * e.bx, gy = 1 + 3 * e.by;
var l = P(gx, gy + 2)[0], r = P(gx + 2, gy)[0], b = P(gx + 2, gy + 2)[1], t = P(gx + 1, gy + 1, TOP[e.id])[1];
if (mx >= l && mx <= r && my >= t && my <= b) {
var cx = P(gx + 1, gy + 1)[0], half = (r - l) / 2, base = P(gx + 1, gy + 1)[1], dy = TH * s;
if (my <= base || Math.abs(mx - cx) / half + Math.abs(my - base) / dy <= 1) return e;
}
}
return null;
}
function draw(time) {
ctx.clearRect(0, 0, W, H);
ctx.globalAlpha = alpha;
var i, j;
for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
var road = ROAD.indexOf(i) >= 0 || ROAD.indexOf(j) >= 0;
diamond(i, j, 1, 1, road ? 'rgba(255,255,255,.08)' : 'rgba(45,140,255,.12)');
}
if (msk) river(time);
var c0 = core(), pulse = (Math.sin(time * .0022) + 1) / 2, base = P(1 + 3 * c0.bx + 1, 1 + 3 * c0.by + 1, 0);
ctx.beginPath(); ctx.ellipse(base[0], base[1], (50 + pulse * 18) * s, (25 + pulse * 9) * s, 0, 0, 6.3);
ctx.strokeStyle = 'rgba(255,211,138,' + (.5 - pulse * .3) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
ARCS.forEach(function (ar, k) {
var A = DEPTS.filter(function (d) { return d.id === ar[0]; })[0], B = DEPTS.filter(function (d) { return d.id === ar[1]; })[0];
var pa = P(1 + 3 * A.bx + 1, 1 + 3 * A.by + 1, TOP[A.id] + 6), pb = P(1 + 3 * B.bx + 1, 1 + 3 * B.by + 1, TOP[B.id] + 6);
var cx = (pa[0] + pb[0]) / 2, cy = Math.min(pa[1], pb[1]) - 34 * s;
ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(cx, cy, pb[0], pb[1]);
ctx.strokeStyle = 'rgba(127,227,255,.3)'; ctx.lineWidth = 1; ctx.stroke();
var q;
for (q = 0; q < 2; q++) {
var t = (time * .00028 + q * .5 + k * .17) % 1, m = 1 - t;
var x = m * m * pa[0] + 2 * m * t * cx + t * t * pb[0], y = m * m * pa[1] + 2 * m * t * cy + t * t * pb[1];
ctx.beginPath(); ctx.arc(x, y, Math.max(1.4, 2.2 * s), 0, 6.3); ctx.fillStyle = '#7FE3FF'; ctx.fill();
}
});
var q2 = [];
boxes.forEach(function (b) { q2.push({ z: b.b.sk != null ? b.b.sk : b.b.gx + b.b.w + b.b.gy + b.b.d + (b.b.z || 0) * .001, f: function () { drawBox(b); } }); });
agents.forEach(function (a) {
var gx = ROAD[a.from[0]], gy = ROAD[a.from[1]];
if (a.path.length) { gx += (ROAD[a.path[0][0]] - gx) * a.t; gy += (ROAD[a.path[0][1]] - gy) * a.t; }
q2.push({ z: gx + gy + .3, f: function () { drawAgent(a); } });
});
q2.sort(function (p, r) { return p.z - r.z; });
q2.forEach(function (it) { it.f(); });
var keep = alpha; alpha = keep * .55;
agents.forEach(function (a) { if (a.wait <= 0) drawAgent(a); });
alpha = keep; ctx.globalAlpha = alpha;
var top = P(1 + 3 * c0.bx + 1, 1 + 3 * c0.by + 1, TOP.core + (msk ? 30 : 8));
var beam = ctx.createLinearGradient(0, top[1], 0, top[1] - 170 * s);
beam.addColorStop(0, 'rgba(255,211,138,.28)'); beam.addColorStop(1, 'rgba(255,211,138,0)');
ctx.fillStyle = beam; ctx.fillRect(top[0] - 7 * s, top[1] - 170 * s, 14 * s, 170 * s);
var glow = ctx.createRadialGradient(top[0], top[1], 0, top[0], top[1], (16 + pulse * 6) * s);
glow.addColorStop(0, 'rgba(255,226,168,1)'); glow.addColorStop(1, 'rgba(255,211,138,0)');
ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(top[0], top[1], (16 + pulse * 6) * s, 0, 6.3); ctx.fill();
DEPTS.forEach(function (d) { label(d, time); });
if (opts.interactive) card();
if (opts.legend) {
var fs = Math.max(10, Math.min(12.5, 10.5 * s * 1.3)), lx = 10, ly = H - 12 - fs * 3.3, rows = [['#7FE3FF', 'ИИ-агенты: контент, трафик, продажи'], ['#FFD38A', 'Человек проводит встречу'], ['#22C55E', 'Финансы: оплата и учёт']];
ctx.font = '600 ' + fs + 'px Manrope, "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
rows.forEach(function (r, i) {
ctx.beginPath(); ctx.arc(lx + 4, ly + i * fs * 1.45, 3.4, 0, 6.3); ctx.fillStyle = r[0]; ctx.fill();
ctx.fillStyle = 'rgba(230,238,252,.92)'; ctx.fillText(r[1], lx + 14, ly + i * fs * 1.45 + .5);
});
}
ctx.globalAlpha = 1;
}
function loop(now) {
if (!running) return;
var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
agents.forEach(function (a) { step(a, dt, rnd); });
draw(now - t0);
raf = root.requestAnimationFrame(loop);
}
function start() { if (running || reduce) return; running = true; last = 0; raf = root.requestAnimationFrame(loop); }
function stop() { running = false; root.cancelAnimationFrame(raf); }
resize();
if (opts.interactive) {
var pos = function (e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
var redraw = function () { if (!running) draw(performance.now() - t0); };
canvas.addEventListener('pointermove', function (e) {
if (e.pointerType === 'touch') return;
var p = pos(e), d = hit(p[0], p[1]);
canvas.style.cursor = d ? 'pointer' : '';
if (d !== hover) { hover = d; redraw(); }
});
canvas.addEventListener('pointerleave', function () { if (hover) { hover = null; canvas.style.cursor = ''; redraw(); } });
canvas.addEventListener('click', function (e) {
var p = pos(e), d = hit(p[0], p[1]);
pick = d && d !== pick ? d : null;
if (opts.onPick) try { opts.onPick(pick ? { id: pick.id, label: pick.label, text: INFO[pick.id] } : null); } catch (_) {}
redraw();
});
}
var ro =root.ResizeObserver ? new root.ResizeObserver(resize) : null;
if (ro) ro.observe(canvas); else root.addEventListener('resize', resize);
var io = root.IntersectionObserver ? new root.IntersectionObserver(function (e) { (e[0].isIntersecting && !document.hidden) ? start() : stop(); }) : null;
if (io) io.observe(canvas); else start();
document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
return { stop: stop, start: start, _agents: function () { return agents; }, _advance: function (sec) { for (var i = 0; i < sec / .05; i++) agents.forEach(function (a) { step(a, .05, rnd); }); draw(performance.now() - t0); } };
}
root.LMCity = { mount: mount, version: '1.2' };
})(typeof window !== 'undefined' ? window : this);
