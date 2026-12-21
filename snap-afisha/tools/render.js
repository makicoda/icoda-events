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
// Эмодзи картинками Twemoji (графика CC-BY 4.0): имя файла = кодпоинты без FE0F
const emojiImg = ch => {
  const cp = [...ch].map(c => c.codePointAt(0)).filter(c => c !== 0xfe0f).map(c => c.toString(16)).join('-');
  return `<img src="file://${path.join(ROOT, 'node_modules/@twemoji/svg', cp + '.svg')}" alt="${ch}">`;
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function coverHtml(c) {
  // Обложка под превью альбома Telegram: всё в центральной полосе ~140–940 px, края могут обрезаться.
  const names = ['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
  const days = c.days.map((d, i) => {
    const em = data.events.filter(e => (e.days || []).includes(i)).map(e => `<span>${emojiImg(e.emoji)}</span>`).join('');
    return `<div class="day"><b>${names[i]}</b><i>${d}</i><s>${em}</s></div>`;
  }).join('');
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden}
.cover{position:relative;width:1080px;height:1080px;background:var(--accent);display:flex;flex-direction:column;align-items:center;justify-content:center}
h1{font:700 132px/1.1 Oswald,Impact,sans-serif;letter-spacing:.01em;color:#fff;text-transform:uppercase;text-align:center}
h1 span{display:block}
.sub{margin-top:16px;font:700 30px Manrope,system-ui,sans-serif;letter-spacing:.08em;color:#fff;text-transform:uppercase}
.row{margin-top:44px;display:flex;gap:12px}
.day{width:104px;height:236px;background:#fff;border-radius:22px;padding:18px 0 16px;display:flex;flex-direction:column;align-items:center}
.day b{font:800 22px Manrope,system-ui,sans-serif;letter-spacing:.08em;color:var(--accent)}
.day i{margin-top:6px;font:700 64px/1 Oswald,Impact,sans-serif;color:#111;font-style:normal}
.day s{margin-top:auto;width:92px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;text-decoration:none}
.day s span{width:42px;height:42px;border-radius:50%;background:#d9e2ff;display:flex;align-items:center;justify-content:center}
.day s img{width:28px;height:28px;display:block}
.brand{position:absolute;left:0;right:0;bottom:64px;text-align:center;font:600 30px Manrope,system-ui,sans-serif;letter-spacing:.1em;color:#fff;text-transform:uppercase}
</style></head><body style="--accent:${ACCENT}"><div class="cover">
<h1><span>Афиша</span><span>недели</span></h1>
<div class="sub">${esc(c.range)}</div>
<div class="row">${days}</div>
<div class="brand">SNAP | Гомель</div>
</div></body></html>`;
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
      if (nxt.firstChild && nxt.firstChild.nodeType === 3) { const b3 = baselineOf(nxt.firstChild, 0); nextTop = b3 - ctx.measureText(nxt.textContent.toUpperCase()).actualBoundingBoxAscent; } else nextTop = nxt.getBoundingClientRect().top;
    }
    results.push({ tail: +tail.toFixed(1), nextTop: +nextTop.toFixed(1), gap: +(nextTop - tail).toFixed(1) });
  }
  return { dDesc, results, lines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) };
})()`;


// Декор поля для текста. Режимы: none — чистое поле (по умолчанию); tint — бледные формы; lines — тонкие контуры; tint+lines — оба слоя.
const DECOR_MODE = process.env.DECOR || data.decor || 'none';
const DECOR_JS = `((mode) => {
  const svg = document.querySelector('.deco'); if (!svg) return null;
  const NS = 'http://www.w3.org/2000/svg';
  let h = 2166136261; for (const c of svg.dataset.seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = (lo, hi) => lo + (hi - lo) * rnd();
  const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  function cr(pts, closed) {
    const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + [c1, c2, p2].map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    }
    return d + (closed ? 'Z' : '');
  }
  // форма = набор точек; контуры получаются масштабированием к центру
  function blobPts(cx, cy, r, lump) {
    const k = [2, 3, 5].map(f => [f, R(-lump, lump), R(0, 6.28)]), pts = [];
    for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; let rr = r; for (const [f, am, ph] of k) rr += r * am * Math.sin(f * t + ph); pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); }
    return { pts, c: [cx, cy] };
  }
  function wormPts(x0, y0, x1, y1, wig, n) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, o = (i === 0 || i === n) ? 0 : R(0.5, 1) * wig * (i % 2 ? 1 : -1); pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]); }
    return pts;
  }
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const scale = (b, s) => b.pts.map(([x, y]) => [b.c[0] + (x - b.c[0]) * s, b.c[1] + (y - b.c[1]) * s]);
  const tint = '#e2e8ff', ln = { fill: 'none', stroke: accent, 'stroke-opacity': 0.32, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const T = mode.includes('tint'), Lw = mode.includes('lines');
  // крупное пятно справа, уходит за край
  const b1 = blobPts(R(1010, 1080), R(170, 280), R(150, 185), 0.2);
  // пятно сверху, срезано верхним краем
  const b2 = blobPts(R(420, 640), R(-40, -15), R(80, 105), 0.24);
  // толстые трубки: снизу слева и снизу справа
  const w1 = wormPts(R(-60, -20), R(400, 480), R(330, 470), R(590, 620), R(50, 80), 4), ww1 = R(56, 70);
  const w2 = wormPts(R(700, 800), R(600, 620), R(1120, 1140), R(420, 480), R(30, 50), 3), ww2 = R(40, 52);
  if (T) {
    el('path', { d: cr(b1.pts, true), fill: tint }); el('path', { d: cr(b2.pts, true), fill: tint });
    for (const [w, ww] of [[w1, ww1], [w2, ww2]]) el('path', { d: cr(w, false), fill: 'none', stroke: tint, 'stroke-width': ww, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  if (Lw) {
    // контуры вокруг пятен: снаружи и внутри, как волны
    for (const s of (T ? [1.12, 1.26] : [1, 0.8, 0.6])) { el('path', { d: cr(scale(b1, s), true), ...ln }); }
    for (const s of (T ? [1.18] : [1, 0.72])) { el('path', { d: cr(scale(b2, s), true), ...ln }); }
    // трубки: две параллельные линии по краям (полая трубка) + осевая
    for (const [w, ww] of [[w1, ww1], [w2, ww2]]) {
      const d = cr(w, false);
      if (T) { el('path', { d, ...ln, 'stroke-width': ww + 26 }).setAttribute('stroke-opacity', 0); }
      const outer = el('path', { d, fill: 'none', stroke: accent, 'stroke-opacity': 0.32, 'stroke-width': ww + (T ? 24 : 4), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const inner = el('path', { d, fill: 'none', stroke: T ? tint : '#f3f5ff', 'stroke-width': ww + (T ? 20 : 0), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      if (T) el('path', { d, fill: 'none', stroke: tint, 'stroke-width': ww, 'stroke-linecap': 'round' });
      else el('path', { d, ...ln, 'stroke-dasharray': '2 10' });
    }
  }
  return { mode, shapes: svg.childNodes.length };
})(${JSON.stringify(DECOR_MODE)})`;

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
      const emojiOk = [...document.querySelectorAll('.day img')].every(i => i.complete && i.naturalWidth > 0) && document.querySelectorAll('.day img').length;
      const u = ['h1', '.sub', '.row', '.brand'].map(q => { const rg = document.createRange(); rg.selectNodeContents(document.querySelector(q)); const r = q === '.row' ? document.querySelector(q).getBoundingClientRect() : rg.getBoundingClientRect(); return [q, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; });
      return { boxes: u, emojiOk };
    }));
    if (j.kind === 'event') r.decor = await page.evaluate(DECOR_JS);
    r.dTail = await page.evaluate(D_TAIL_CHECK);
    await page.screenshot({ path: path.join(weekDir, j.file + '.png'), clip: { x: 0, y: 0, width: 1080, height: 1080 } });
    report.push({ file: j.file + '.png', ...r });
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
