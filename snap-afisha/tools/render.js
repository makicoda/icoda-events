// Рендер карусели SNAP | Гомель: node tools/render.js <week-dir>
// week-dir содержит data.json; PNG и html/ пишутся туда же.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const weekDir = path.resolve(process.argv[2]);
const data = JSON.parse(fs.readFileSync(path.join(weekDir, 'data.json'), 'utf8'));
const ACCENT = data.accent;

function fontFaces() {
  const want = [['oswald', [700]], ['manrope', [600, 700, 800]]];
  let css = '';
  for (const [fam, weights] of want) {
    for (const w of weights) {
      const src = fs.readFileSync(path.join(ROOT, `node_modules/@fontsource/${fam}/${w}.css`), 'utf8');
      const blocks = src.split('/* ').filter(b => /-(latin|cyrillic)-\d+-normal \*\//.test(b));
      for (const b of blocks) {
        css += b.slice(b.indexOf('@font-face')).replace(/url\(\.\/files\//g,
          `url(file://${path.join(ROOT, `node_modules/@fontsource/${fam}/files/`)}`) + '\n';
      }
    }
  }
  return css;
}
const FONTS = fontFaces();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function coverHtml(c) {
  const days = ['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map((d, i) => `<div class="day"><b>${d}</b><i>${c.days[i]}</i></div>`).join('');
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden}
.cover{width:1080px;height:1080px;background:var(--accent);padding:64px;display:flex;flex-direction:column;gap:36px}
.hd{display:flex;flex-direction:column;gap:12px}
h1{font:700 124px/1.1 Oswald,Impact,sans-serif;letter-spacing:.01em;color:#fff;text-transform:uppercase}
.sub{font:700 30px Manrope,system-ui,sans-serif;letter-spacing:.08em;color:#fff;text-transform:uppercase}
.grid{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:16px}
.day{background:#fff;border-radius:28px;padding:22px 24px;display:flex;flex-direction:column;justify-content:space-between}
.day b{font:800 26px Manrope,system-ui,sans-serif;letter-spacing:.08em;color:var(--accent)}
.day i{font:700 120px/1 Oswald,Impact,sans-serif;color:#111;font-style:normal}
.last{position:relative;background:#111;border-radius:28px;overflow:hidden}
.arrow{position:absolute;left:24px;top:24px;width:84px;height:84px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}
</style></head><body style="--accent:${ACCENT}"><div class="cover">
<div class="hd"><h1>Афиша недели</h1><div class="sub">${esc(c.range)}</div></div>
<div class="grid">${days}
<div class="last"><div class="arrow"><svg width="38" height="38" viewBox="0 0 30 30"><path d="M4 15h22M17 6l9 9-9 9" fill="none" stroke="#111" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
</div></div></body></html>`;
}

function eventHtml(e) {
  const img = e.photo ? `<img src="file://${path.join(weekDir, e.photo)}" alt="">` : '';
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden}
.ev{position:relative;width:1080px;height:1080px;background:#f3f5ff}
.blk{position:absolute;left:0;top:0;width:540px;height:540px;background:var(--accent)}
.t{position:absolute;left:96px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:14px}
.h{font:700 108px/1.1 Oswald,Impact,sans-serif;letter-spacing:.01em;color:#fff;text-transform:uppercase}
.h span{display:block}
.s{font:600 30px Manrope,system-ui,sans-serif;letter-spacing:.1em;color:#fff;text-transform:uppercase}
.ph{position:absolute;left:540px;top:0;width:540px;height:540px;overflow:hidden;background:#c9d6ff}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.bt{position:absolute;left:0;top:540px;width:1080px;height:540px;padding:48px 64px 64px;display:flex;flex-direction:column;overflow:hidden}
.bt>*:not(.deco){position:relative;z-index:1}
.deco{position:absolute;left:0;top:0;width:1080px;height:540px;z-index:0}
h2{font:700 64px/1.05 Oswald,Impact,sans-serif;letter-spacing:.02em;color:var(--accent);text-transform:uppercase;white-space:nowrap}
p{margin-top:18px;flex:1;overflow:hidden;font:600 25px/1.35 Manrope,system-ui,sans-serif;letter-spacing:.02em;color:#1a1f36;text-transform:uppercase}
.dt{display:flex;align-items:center;gap:14px;height:36px;margin-bottom:36px}
.dt span{font:800 26px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:#111;text-transform:uppercase}
.ad{display:flex;align-items:center;gap:18px;height:64px}
.pill{flex:1;height:64px;border-radius:999px;background:var(--accent);display:flex;align-items:center;justify-content:center;font:700 26px Manrope,system-ui,sans-serif;letter-spacing:.05em;color:#fff;text-transform:uppercase}
</style></head><body style="--accent:${ACCENT}"><div class="ev">
<div class="blk"><div class="t"><div class="h"><span>Афиша</span><span>недели</span></div><div class="s">SNAP | Гомель</div></div></div>
<div class="ph">${img}</div>
<div class="bt"><svg class="deco" viewBox="0 0 1080 540" data-seed="${esc(e.slug)}"></svg><h2>${esc(e.title)}</h2><p>${esc(e.desc)}</p>
<div class="dt"><svg width="32" height="32" viewBox="0 0 32 32"><rect x="4" y="7" width="24" height="21" rx="5" fill="none" stroke="var(--accent)" stroke-width="3"/><path d="M4 14h24M10 3v7M22 3v7" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/></svg><span>${esc(e.date)}</span></div>
<div class="ad"><svg width="46" height="60" viewBox="0 0 46 60" style="flex-shrink:0"><path d="M23 2C11.4 2 2 11.2 2 22.6 2 37.5 23 58 23 58s21-20.5 21-35.4C44 11.2 34.6 2 23 2z" fill="var(--accent)"/><circle cx="23" cy="22.5" r="7.5" fill="#f3f5ff"/></svg><div class="pill">${esc(e.address)}</div></div>
</div></div></body></html>`;
}

// Нижняя граница глифа «Д» и верх следующей строки/блока (в px страницы).
const D_TAIL_CHECK = `(() => {
  const res = [];
  const ctx = document.createElement('canvas').getContext('2d');
  function lineInfo(el) {
    // baseline каждой строки: маркер inline-block нулевой высоты
    const cs = getComputedStyle(el);
    ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily.split(',')[0];
    return ctx;
  }
  function probe(textEl) {
    const out = [];
    const walker = document.createTreeWalker(textEl, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const up = n.textContent.toUpperCase();
      for (let i = 0; i < up.length; i++) {
        if (up[i] !== 'Д') continue;
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        out.push({ node: n, i, rect: r.getBoundingClientRect() });
      }
    }
    return out;
  }
  function baselineOf(node, i) {
    const m = document.createElement('i');
    m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    const r = document.createRange(); r.setStart(node, i); r.insert = null;
    const after = node.splitText(i); node.parentNode.insertBefore(m, after);
    const y = m.getBoundingClientRect().top;
    m.remove(); node.parentNode.normalize();
    return y;
  }
  const h = document.querySelector('.h') || document.querySelector('h1');
  const ctx2 = lineInfo(h);
  const dDesc = ctx2.measureText('Д').actualBoundingBoxDescent;
  const capAsc = ctx2.measureText('АФИШАНЕДЕЛИ').actualBoundingBoxAscent;
  const ds = probe(h).map(p => ({ top: p.rect.top, node: p.node, i: p.i }));
  const results = [];
  for (const d of ds) {
    const base = baselineOf(d.node, d.i);
    const tail = base + dDesc;
    // следующая строка внутри заголовка
    const span = d.node.parentElement.tagName === 'SPAN' ? d.node.parentElement : null;
    let nextTop = null;
    if (span && span.nextElementSibling) {
      const b2 = baselineOf(span.nextElementSibling.firstChild, 0);
      nextTop = b2 - capAsc;
    }
    if (nextTop === null) {
      const nxt = h.nextElementSibling;
      // текст подзаголовка: верх его заглавных
      const cs = getComputedStyle(nxt);
      ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily.split(',')[0];
      const tn = nxt.firstChild; const b3 = baselineOf(tn, 0);
      nextTop = b3 - ctx.measureText(nxt.textContent.toUpperCase()).actualBoundingBoxAscent;
    }
    results.push({ tail: +tail.toFixed(1), nextTop: +nextTop.toFixed(1), gap: +(nextTop - tail).toFixed(1) });
  }
  return { dDesc, results, lines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) };
})()`;


const DECOR_JS = `(() => {
  const svg = document.querySelector('.deco'); if (!svg) return null;
  const NS = 'http://www.w3.org/2000/svg';
  let h = 2166136261; for (const c of svg.dataset.seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = (lo, hi) => lo + (hi - lo) * rnd();
  const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  // Catmull-Rom -> cubic Bezier
  function cr(pts, closed) {
    const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + [c1, c2, p2].map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    }
    return d + (closed ? 'Z' : '');
  }
  function blob(cx, cy, r, lump) {
    const k = [2, 3, 5].map(f => [f, R(-lump, lump), R(0, 6.28)]);
    const pts = [];
    for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283; let rr = r; for (const [f, am, ph] of k) rr += r * am * Math.sin(f * t + ph); pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); }
    return cr(pts, true);
  }
  function blobE(cx, cy, rx, ry, lump) {
    const k = [2, 3, 4].map(f => [f, R(-lump, lump), R(0, 6.28)]);
    const pts = [];
    for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283; let m = 1; for (const [f, am, ph] of k) m += am * Math.sin(f * t + ph); pts.push([cx + rx * m * Math.cos(t), cy + ry * m * Math.sin(t)]); }
    return cr(pts, true);
  }
  function worm(x0, y0, x1, y1, wig, n) {
    const pts = []; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (let i = 0; i <= n; i++) { const t = i / n, o = (i === 0 || i === n) ? 0 : R(-wig, wig) * (i % 2 ? 1 : -1); pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]); }
    return cr(pts, false);
  }
  const add = (d, attrs) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); for (const k in attrs) p.setAttribute(k, attrs[k]); svg.appendChild(p); return p; };
  const tint = '#dfe6ff';
  const fill = c => ({ fill: c }), line = (c, w) => ({ fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  // --- светлый слой: под текстом, уходит за края
  add(blob(R(1000, 1090), R(150, 260), R(120, 160), 0.22), fill(tint));
  add(worm(R(-40, -10), R(430, 520), R(260, 420), R(560, 600), R(40, 70), 4), line(tint, R(46, 62)));
  add(blob(R(380, 560), R(-30, -10), R(60, 90), 0.25), fill(tint));
  add(worm(R(760, 840), R(580, 600), R(1100, 1120), R(380, 440), R(30, 50), 3), line(tint, R(34, 48)));
  // --- яркий слой: только в пустых зонах
  const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top - 540, r: r.right, b: r.bottom - 540 }; };
  const rg = document.createRange(); rg.selectNodeContents(document.querySelector('h2')); const tb = rg.getBoundingClientRect();
  const titleR = tb.right, titleB = tb.bottom - 540;
  const rs = document.createRange(); rs.selectNodeContents(document.querySelector('.dt span')); const dtR = rs.getBoundingClientRect().right;
  const pt = document.createRange(); pt.selectNodeContents(document.querySelector('p')); const pRects = [...pt.getClientRects()].map(r => ({ l: r.left, t: r.top - 540, r: r.right, b: r.bottom - 540 }));
  const descB = Math.max(...pRects.map(r => r.b));
  const dtB = (() => { const r = rs.getBoundingClientRect(); return { l: 64, t: r.top - 540, r: r.right, b: r.bottom - 540 }; })();
  const texts = [...pRects, { l: 64, t: 48, r: titleR, b: titleB }, dtB, box(document.querySelector('.ad'))];
  const hitOf = el => {
    const b = el.getBoundingClientRect(); const sw = Math.max(0, ...[el, ...el.querySelectorAll('*')].map(x => parseFloat(x.getAttribute('stroke-width') || 0))) / 2;
    const e = { l: b.left - sw - 14, t: b.top - 540 - sw - 14, r: b.right + sw + 14, b: b.bottom - 540 + sw + 14 };
    return texts.filter(t => e.l < t.r && e.r > t.l && e.t < t.b && e.b > t.t).map(t => [Math.round(e.l), Math.round(e.t), Math.round(t.l), Math.round(t.t)]);
  };
  const accents = [], hits = [];
  function place(make) {
    for (let i = 0; i < 40; i++) { const el = make(); if (!hitOf(el).length) { accents.push(el); return; } el.remove(); }
  }
  // справа от названия: пятно, уходящее за правый край
  if (1080 - titleR > 200) place(() => { const r = R(38, 48); return add(blob(R(Math.max(titleR + 90, 1040), 1075), R(66, 80), r, 0.2), fill(accent)); });
  // S-трубка: от свободного места после последней строки описания вниз к строке даты и за правый край
  const pathHits = (pth, rad) => {
    const L = pth.getTotalLength(), out = [];
    for (let d = 0; d <= L; d += 3) {
      const q = pth.getPointAtLength(d);
      for (const t of texts) { const dx = Math.max(t.l - q.x, 0, q.x - t.r), dy = Math.max(t.t - q.y, 0, q.y - t.b); if (Math.hypot(dx, dy) < rad) { out.push([Math.round(q.x), Math.round(q.y), Math.round(t.l), Math.round(t.t)]); break; } }
      if (out.length) break;
    }
    return out;
  };
  const lastLine = pRects.reduce((m, r) => r.b > m.b + 1 ? r : (Math.abs(r.b - m.b) < 1 && r.r > m.r ? r : m), pRects[0]);
  const yDt = (dtB.t + dtB.b) / 2;
  let tube = null;
  for (let i = 0; i < 60 && !tube; i++) {
    const w = R(24, 30), x0 = Math.max(lastLine.r, dtR) + R(60, 110), y0 = lastLine.t + w * 0.85 + R(16, 22);
    if (x0 > 900) break;
    const pts = [[x0, y0], [x0 + R(70, 110), yDt + R(6, 14)], [x0 + R(220, 280), yDt - R(4, 14)], [1130, yDt + R(-6, 10)]];
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    const pth = document.createElementNS(NS, 'path'); pth.setAttribute('d', cr(pts, false));
    for (const [k, v] of Object.entries(line(accent, w))) pth.setAttribute(k, v); g.appendChild(pth);
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x0); c.setAttribute('cy', y0); c.setAttribute('r', w * 0.85); c.setAttribute('fill', accent); g.appendChild(c);
    if (pathHits(pth, w * 0.85 + 14).length) g.remove(); else tube = g;
  }
  if (tube) accents.push(tube);
  for (const el of accents) hits.push(...(el.tagName === 'g' ? pathHits(el.querySelector('path'), parseFloat(el.querySelector('circle').getAttribute('r')) + 14) : hitOf(el)));
  return { accents: accents.length, hits };
})()`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  const htmlDir = path.join(weekDir, 'html'); fs.mkdirSync(htmlDir, { recursive: true });
  const jobs = [{ file: '01_cover', html: coverHtml(data.cover), kind: 'cover' },
    ...data.events.map((e, k) => ({ file: `0${k + 2}_${e.slug}`, html: eventHtml(e), kind: 'event' }))];
  const report = [];
  for (const j of jobs) {
    const hp = path.join(htmlDir, j.file + '.html'); fs.writeFileSync(hp, j.html);
    await page.goto('file://' + hp); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => document.fonts.load('700 64px Oswald').then(() => Promise.all(['600','700','800'].map(w => document.fonts.load(w + ' 25px Manrope')))));
    const r = await page.evaluate(() => ({
      oswald: document.fonts.check('700 64px Oswald'), manrope: document.fonts.check('600 25px Manrope'),
      manrope700: document.fonts.check('700 26px Manrope'), manrope800: document.fonts.check('800 26px Manrope'),
    }));
    if (j.kind === 'event') Object.assign(r, await page.evaluate(() => {
      const h2 = document.querySelector('h2'), p = document.querySelector('p'), pill = document.querySelector('.pill');
      const lh = parseFloat(getComputedStyle(p).lineHeight);
      const rg = document.createRange(); rg.selectNodeContents(p);
      const textH = rg.getBoundingClientRect().height;
      return { titleOneLine: h2.scrollWidth <= h2.clientWidth && h2.getBoundingClientRect().height < 64 * 1.05 * 1.5,
        descFits: p.scrollHeight <= p.clientHeight, descLines: Math.round(textH / lh), descChars: p.textContent.length,
        pillFits: pill.scrollWidth <= pill.clientWidth,
        dt: document.querySelector('.dt').getBoundingClientRect().top, ad: document.querySelector('.ad').getBoundingClientRect().top };
    }));
    else Object.assign(r, await page.evaluate(() => {
      const c = document.querySelector('.day').getBoundingClientRect();
      return { cell: [Math.round(c.width), Math.round(c.height)] };
    }));
    if (j.kind === 'event') r.decor = await page.evaluate(DECOR_JS);
    r.dTail = await page.evaluate(D_TAIL_CHECK);
    await page.screenshot({ path: path.join(weekDir, j.file + '.png'), clip: { x: 0, y: 0, width: 1080, height: 1080 } });
    report.push({ file: j.file + '.png', ...r });
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
