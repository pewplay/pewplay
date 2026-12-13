#!/usr/bin/env node
// Prova automatica della latenza per i giochi online in tempo reale che usano multiplayer/pewplay-net.js.
// Nessun hook da scrivere: il gioco registra le sonde con net.probe(nome, fn) (vedi multiplayer/README.md).
//
//   python3 -m http.server 8766 &   (dalla cartella che contiene il gioco)
//   node pewplay/tools/mp-test/lag-test.cjs http://localhost:8766/<gioco>/index.html [opzioni]
//     --delay 0,50,100,150   ritardi da provare (ms, in una sola direzione, sul collegamento diretto)
//     --jitter 20            ± ms casuali   --loss 2   % persi sul canale veloce   --seconds 8 per ogni ritardo
//     --no-direct            solo Firebase (finto): ritardi non simulati, misura il ritorno a Firebase
//     --ricetta r.json       passi dopo la lobby: { "online": { "host": [...], "guest": [...] } } (stessi passi di
//                            tools/revisione/scatti.cjs); default: tools/revisione/ricette/<gioco>.json
//
// Sonde (coordinate del gioco, uguali sui due schermi): 'ball' → [x, y], 'p0' / 'p1' → [x, y] (pezzo dell'host /
// dell'ospite), 'meScreen' → [clientX, clientY] del proprio pezzo sullo schermo (per il comando locale).
// Misura: (1) comando locale: distanza tra puntatore e proprio pezzo al fotogramma dopo il movimento (deve essere ~0);
//         (2) per ogni ritardo: differenza tra host e ospite di 'ball' e del pezzo dell'altro, in unità del gioco
//             (media e 95° percentile), più RTT/jitter/persi visti da net.stats().
// Esce con codice 1 se il comando locale resta indietro (> 2 px) o ci sono errori in pagina.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const url = process.argv[2];
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const noDirect = process.argv.includes('--no-direct');
if (!url) { console.error('Uso: node lag-test.cjs <url index.html> [--delay 0,50,100,150] [--jitter 20] [--loss 2] [--seconds 8]'); process.exit(1); }
const delays = String(arg('--delay', '0,50,100,150')).split(',').map(Number);
const jitter = +arg('--jitter', 20), loss = +arg('--loss', 2), secs = +arg('--seconds', 8);
const game = url.replace(/\/index\.html.*$/, '').split('/').pop();
const rp = arg('--ricetta', path.join(__dirname, '..', 'revisione', 'ricette', game + '.json'));
const R = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : {};
const fake = fs.readFileSync(path.join(__dirname, 'fake-firebase.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// rete simulata dentro la pagina: ritardo ± jitter su entrambi i canali, persi solo sul canale veloce
const netSim = () => {
  window.__sim = { delay: 0, jitter: 0, loss: 0 };
  const send = RTCDataChannel.prototype.send; let lastSure = 0;
  RTCDataChannel.prototype.send = function (data) {
    const s = window.__sim, fast = this.label === 'fast';
    if (!s.delay && !s.jitter && !s.loss) return send.call(this, data);
    if (fast && Math.random() * 100 < s.loss) return;
    let at = performance.now() + Math.max(0, s.delay + (Math.random() * 2 - 1) * s.jitter);
    if (!fast) { at = Math.max(at, lastSure + 0.1); lastSure = at; }       // il canale sicuro resta in ordine
    setTimeout(() => { try { send.call(this, data); } catch (e) { /* chiuso */ } }, at - performance.now());
  };
};

async function steps(page, list) {
  for (const [k, a, b] of list || []) {
    if (k === 'click') await page.click(a, { timeout: 5000 });
    else if (k === 'key') await page.keyboard.press(a);
    else if (k === 'wait') await sleep(a);
    else if (k === 'eval') await page.evaluate(a);
    else if (k === 'tap') { const v = page.viewportSize(); await page.mouse.click(a * v.width, b * v.height); }
  }
}
const pct = (a, p) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const f1 = x => (isNaN(x) ? '–' : x.toFixed(1));

(async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fake }));
  if (noDirect) await ctx.addInitScript(() => { window.RTCPeerConnection = undefined; });
  else await ctx.addInitScript(netSim);
  const host = await ctx.newPage(), guest = await ctx.newPage();
  let errors = 0;
  for (const [p, n] of [[host, 'host'], [guest, 'guest']]) {
    p.on('pageerror', e => { errors++; console.log(n, 'ERRORE', e.message); });
    await p.goto(url);
  }
  await host.click('#btn-online'); await host.click('.ppl-btn.primary');
  await host.waitForSelector('.ppl-code', { timeout: 10000 });
  const code = (await host.$eval('.ppl-code', e => e.textContent)).trim();
  await guest.click('#btn-online'); await guest.click('.ppl-box .ppl-btn:nth-of-type(2)');
  await guest.fill('.ppl-input', code); await guest.keyboard.press('Enter');
  await sleep(3000);
  await steps(host, R.online && R.online.host); await steps(guest, R.online && R.online.guest);
  await sleep(1500);
  const probeNames = await host.evaluate(() => Object.keys(window.__pewplayNetProbes || {}));
  if (!probeNames.length) { console.log('NESSUNA SONDA: il gioco non chiama net.probe(...) (o non usa pewplay-net.js)'); await browser.close(); process.exit(1); }
  const read = p => p.evaluate(() => { const o = {}; const P = window.__pewplayNetProbes || {}; for (const k in P) { try { o[k] = P[k](); } catch (e) { o[k] = null; } } return o; });

  // (1) comando locale dell'ospite: muovo il puntatore, al fotogramma dopo il pezzo deve essere lì
  const local = [];
  if (probeNames.includes('meScreen')) {
    const start = await guest.evaluate(() => window.__pewplayNetProbes.meScreen());
    for (let i = 0; i < 30; i++) {
      const x = start[0] + Math.sin(i / 3) * 80, y = start[1] + Math.cos(i / 4) * 40;
      await guest.mouse.move(x, y);
      const got = await guest.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(window.__pewplayNetProbes.meScreen())))));
      local.push(Math.hypot(got[0] - x, got[1] - y));
    }
    console.log(`comando locale: errore medio ${f1(local.reduce((a, b) => a + b, 0) / local.length)} px, max ${f1(Math.max(...local))} px (deve essere ~0)`);
  } else console.log('comando locale: sonda "meScreen" mancante, non misurato');

  // (2) differenza host/ospite con rete simulata
  const rows = [];
  for (const d of noDirect ? [0] : delays) {
    for (const p of [host, guest]) await p.evaluate(([d, j, l]) => { if (window.__sim) Object.assign(window.__sim, { delay: d, jitter: d ? j : 0, loss: d ? l : 0 }); }, [d, jitter, loss]);
    await sleep(1500);
    const err = {}; let stats = null;
    const t0 = Date.now();
    let k = 0;
    while (Date.now() - t0 < secs * 1000) {
      // l'ospite muove il suo pezzo mentre si misura
      await guest.mouse.move(400 + Math.sin(k / 5) * 200, 300 + Math.cos(k / 7) * 120, { steps: 3 }); k++; await sleep(30);
      const [a, b] = await Promise.all([read(host), read(guest)]);
      for (const n of ['ball', 'p0', 'p1']) if (a[n] && b[n]) (err[n] = err[n] || []).push(Math.hypot(a[n][0] - b[n][0], a[n][1] - b[n][1]));
      await sleep(80);
    }
    stats = await guest.evaluate(() => (window.__pewplayNetStats ? window.__pewplayNetStats() : null));
    rows.push({ d, err, stats });
  }
  console.log(`\nritardo  ${['ball', 'p0', 'p1'].map(n => (n + ' media/95%').padEnd(18)).join('')} rete (ospite)`);
  for (const { d, err, stats } of rows) {
    const cols = ['ball', 'p0', 'p1'].map(n => (err[n] ? `${f1(err[n].reduce((a, b) => a + b, 0) / err[n].length)} / ${f1(pct(err[n], 0.95))}` : '–').padEnd(18)).join('');
    const st = stats ? `RTT ${stats.rtt} (rete ${stats.netRtt == null ? '–' : stats.netRtt}) jitter ${stats.jitter} persi ${stats.loss}% tardi ${stats.late} età ${stats.age} ${stats.direct ? 'direct' : 'relay'} ${stats.fps} fps` : '(net.stats non esposto)';
    console.log(`${String(noDirect ? 'firebase' : d + '±' + (d ? jitter : 0)).padEnd(9)}${cols}${st}`);
  }
  console.log('\nUnità del gioco (le stesse delle sonde). La differenza include il ritardo vero della rete simulata: confronta prima/dopo e tra i ritardi.');
  await browser.close();
  const bad = errors || (local.length && Math.max(...local) > 2);
  console.log(bad ? 'RISULTATO: DA SISTEMARE' : 'RISULTATO: ok');
  process.exit(bad ? 1 : 0);
})();
