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
.bt{position:absolute;left:0;top:540px;width:1080px;height:540px;padding:48px 64px 64px;display:flex;flex-direction:column}
h2{font:700 64px/1.05 Oswald,Impact,sans-serif;letter-spacing:.02em;color:var(--accent);text-transform:uppercase;white-space:nowrap}
p{margin-top:18px;flex:1;overflow:hidden;font:600 25px/1.35 Manrope,system-ui,sans-serif;letter-spacing:.02em;color:#1a1f36;text-transform:uppercase}
.dt{display:flex;align-items:center;gap:14px;height:36px;margin-bottom:36px}
.dt span{font:800 26px Manrope,system-ui,sans-serif;letter-spacing:.06em;color:#111;text-transform:uppercase}
.ad{display:flex;align-items:center;gap:18px;height:64px}
.pill{flex:1;height:64px;border-radius:999px;background:var(--accent);display:flex;align-items:center;justify-content:center;font:700 26px Manrope,system-ui,sans-serif;letter-spacing:.05em;color:#fff;text-transform:uppercase}
</style></head><body style="--accent:${ACCENT}"><div class="ev">
<div class="blk"><div class="t"><div class="h"><span>Афиша</span><span>недели</span></div><div class="s">SNAP | Гомель</div></div></div>
<div class="ph">${img}</div>
<div class="bt"><h2>${esc(e.title)}</h2><p>${esc(e.desc)}</p>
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
    r.dTail = await page.evaluate(D_TAIL_CHECK);
    await page.screenshot({ path: path.join(weekDir, j.file + '.png'), clip: { x: 0, y: 0, width: 1080, height: 1080 } });
    report.push({ file: j.file + '.png', ...r });
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
