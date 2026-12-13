#!/usr/bin/env node
// Prove con screenshot e immagini del gioco, con output CORTO e UN foglio riassuntivo da guardare
// (invece di decine di PNG: costa molti meno token).
//
//   node tools/revisione/scatti.cjs prova    ../<gioco> [--ricetta r.json] [--out dir]
//   node tools/revisione/scatti.cjs immagini ../<gioco> --ricetta r.json
//
// prova:    schermata iniziale a 1280×720, 390×844, 360×640, 320×568, 844×390 in chiaro e scuro
//           (+ partita e pausa se la ricetta ha "partita"/"pausa"); controlla errori in console,
//           scorrimento della schermata iniziale e angoli (corner-check). Scrive <out>/foglio-*.png.
// immagini: scrive nel gioco cover.png 1280×720, screenshots/N.png 1280×720 e preview.png 512×512
//           seguendo la ricetta, poi <out>/foglio-immagini.png per controllarle.
//
// Ricetta (JSON, tienila in tools/revisione/ricette/<gioco>.json così si può rifare):
// { "partita": [passi...],            // dalla schermata iniziale a una partita in corso
//   "pausa":   [passi...],            // da partita a pannello di pausa (default: ["key","Escape"])
//   "immagini": [ { "file": "cover.png", "tema": "dark", "passi": [...] },
//                 { "file": "screenshots/1.png", "tema": "light", "passi": [...] },
//                 { "file": "preview.png", "tema": "light", "passi": [...], "ritaglio": [x,y,w,h] } ] }
// preview.png: viewport 1280×720, poi ritaglio quadrato (default: centro, lato 600) ridotto a 512×512.
// Passi: ["click", sel] ["key", tasto] ["hold", tasto, ms] ["keys", "ArrowLeft ArrowUp", gapMs]
//        ["wait", ms] ["eval", "codice js"] ["tap", fx, fy] (frazioni del viewport)
//        ["drag", fx1, fy1, fx2, fy2] ["random", "ArrowLeft,ArrowRight,Space", n, gapMs]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [mode, dir] = process.argv.slice(2);
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (!mode || !dir) { console.log('Uso: scatti.cjs prova|immagini ../<gioco> [--ricetta r.json] [--out dir]'); process.exit(1); }
const game = path.resolve(dir), name = path.basename(game);
const out = path.resolve(arg('--out') || path.join(require('os').tmpdir(), 'scatti-' + name));
fs.mkdirSync(out, { recursive: true });
const rp = arg('--ricetta') || path.join(__dirname, 'ricette', name + '.json');
const R = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : {};
const url = 'file://' + path.join(game, 'index.html');
const TOOLS = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run(page, steps, vp) {
  for (const s of steps || []) {
    const [k, a, b, c, d] = s;
    if (k === 'click') await page.click(a, { timeout: 5000 });
    else if (k === 'key') await page.keyboard.press(a);
    else if (k === 'hold') { await page.keyboard.down(a); await sleep(b || 300); await page.keyboard.up(a); }
    else if (k === 'keys') for (const t of a.split(/\s+/)) { await page.keyboard.press(t); await sleep(b || 120); }
    else if (k === 'wait') await sleep(a);
    else if (k === 'eval') await page.evaluate(a);
    else if (k === 'tap') await page.mouse.click(a * vp.width, b * vp.height);
    else if (k === 'drag') { await page.mouse.move(a * vp.width, b * vp.height); await page.mouse.down(); await page.mouse.move(c * vp.width, d * vp.height, { steps: 8 }); await page.mouse.up(); }
    else if (k === 'random') { const ks = a.split(','); for (let i = 0; i < (b || 20); i++) { await page.keyboard.press(ks[Math.floor(Math.random() * ks.length)]); await sleep(c || 150); } }
    else throw new Error('passo sconosciuto: ' + k);
  }
}

function sheet(files, dest, h) {
  // foglio riassuntivo con PIL: miniature alte h px con etichetta
  const py = `
import sys,json
from PIL import Image,ImageDraw
fs=json.loads(sys.argv[1]);H=int(sys.argv[3]);ims=[]
for f in fs:
  im=Image.open(f).convert('RGB');w=int(im.width*H/im.height);ims.append((im.resize((w,H)),f.split('/')[-1][:-4]))
W=1800;x=y=0;rows=[[]]
for im,l in ims:
  if x+im.width>W and rows[-1]: rows.append([]);x=0
  rows[-1].append((im,l));x+=im.width+8
S=Image.new('RGB',(W,len(rows)*(H+22)),(120,120,120));d=ImageDraw.Draw(S)
for r,row in enumerate(rows):
  x=0
  for im,l in row: S.paste(im,(x,r*(H+22)+20));d.text((x+2,r*(H+22)+4),l,fill=(255,255,255));x+=im.width+8
S.save(sys.argv[2])`;
  execFileSync('python3', ['-c', py, JSON.stringify(files), dest, String(h)]);
}

(async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const problems = [];
  async function shot(vpName, theme, steps, file, phone) {
    const [w, h] = vpName.split('x').map(Number);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, hasTouch: !!phone, isMobile: !!phone, deviceScaleFactor: 1 });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(url); await sleep(500);
    try { await run(page, steps, { width: w, height: h }); } catch (e) { problems.push(`${file}: passo fallito (${e.message.split('\n')[0]})`); }
    await sleep(300);
    const scroll = await page.evaluate(() => { const e = document.querySelector('.pp-start') || document.scrollingElement; return e.scrollHeight > e.clientHeight + 2 || document.scrollingElement.scrollHeight > innerHeight + 2; });
    await page.screenshot({ path: file });
    errs.forEach(e => problems.push(`${path.basename(file)}: console: ${e.slice(0, 160)}`));
    await ctx.close();
    return scroll;
  }
  if (mode === 'prova') {
    const VPS = [['1280x720'], ['390x844', 1], ['360x640', 1], ['320x568', 1], ['844x390', 1]];
    const start = [], play = [];
    for (const theme of ['light', 'dark']) for (const [vp, ph] of VPS) {
      const f = path.join(out, `start-${vp}-${theme}.png`);
      if (await shot(vp, theme, [], f, ph)) problems.push(`schermata iniziale SCORRE a ${vp} ${theme}`);
      start.push(f);
      if (R.partita && vp !== '360x640') {
        const g = path.join(out, `gioco-${vp}-${theme}.png`); await shot(vp, theme, R.partita, g, ph); play.push(g);
        if (vp === '390x844' || vp === '1280x720') { const p = path.join(out, `pausa-${vp}-${theme}.png`); await shot(vp, theme, [...R.partita, ...(R.pausa || [['key', 'Escape']])], p, ph); play.push(p); }
      }
    }
    for (const f of [...start, ...play]) if (/390x844|320x568|844x390/.test(f)) {
      const r = execFileSync('python3', [path.join(TOOLS, 'corner-check', 'corner-check.py'), f]).toString().trim();
      if (r !== 'ok') problems.push(`${path.basename(f)}: angoli ${r} (guarda se è solo sfondo)`);
    }
    sheet(start, path.join(out, 'foglio-start.png'), 300);
    if (play.length) sheet(play, path.join(out, 'foglio-gioco.png'), 300);
    console.log(`fogli: ${out}/foglio-start.png${play.length ? ' e foglio-gioco.png' : ' (nessuna "partita" nella ricetta)'}`);
  } else if (mode === 'immagini') {
    if (!R.immagini) { console.log('la ricetta non ha "immagini"'); process.exit(1); }
    const done = [];
    for (const im of R.immagini) {
      const dest = path.join(game, im.file); fs.mkdirSync(path.dirname(dest), { recursive: true });
      const tmp = path.join(out, 'raw-' + im.file.replace(/\//g, '-'));
      await shot('1280x720', im.tema || 'light', im.passi, tmp, false);
      if (/preview\.png$/.test(im.file)) {
        const [x, y, w, h] = im.ritaglio || [340, 60, 600, 600];
        execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).crop((${x},${y},${x + w},${y + h})).resize((512,512),Image.LANCZOS).save(sys.argv[2])`, tmp, dest]);
      } else fs.copyFileSync(tmp, dest);
      done.push(dest);
    }
    sheet(done, path.join(out, 'foglio-immagini.png'), 280);
    console.log(`scritte ${done.length} immagini; foglio: ${out}/foglio-immagini.png`);
  }
  await browser.close();
  console.log(problems.length ? 'PROBLEMI:\n- ' + problems.join('\n- ') : 'nessun problema rilevato');
})();
