#!/usr/bin/env node
// Prova del multiplayer online tra due pagine, senza rete: il finto SDK Firebase (fake-firebase.js)
// sostituisce quello di gstatic.com e il collegamento diretto WebRTC funziona tra le due pagine.
//
// Uso (dalla cartella che CONTIENE il gioco, servita da un server statico):
//   python3 -m http.server 8766 &
//   node pewplay/tools/mp-test/online-test.cjs http://localhost:8766/<gioco>/index.html [--no-direct]
//
// Apre "host" e "guest", crea la partita con codice dalla lobby comune, la fa entrare all'ospite e
// controlla che entrambi escano dalla lobby. Salva due screenshot (mp-host.png, mp-guest.png).
// Per controlli specifici del gioco (posizioni, punteggio) aggiungi un hook di test in una COPIA del gioco.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const url = process.argv[2];
const noDirect = process.argv.includes('--no-direct');
if (!url) { console.error('Uso: node online-test.cjs <url index.html> [--no-direct]'); process.exit(1); }
const fake = fs.readFileSync(path.join(__dirname, 'fake-firebase.js'), 'utf8');
(async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fake }));
  if (noDirect) await ctx.addInitScript(() => { window.RTCPeerConnection = undefined; });
  const host = await ctx.newPage(), guest = await ctx.newPage();
  let errors = 0;
  for (const [p, n] of [[host, 'host'], [guest, 'guest']]) {
    p.on('pageerror', e => { errors++; console.log(n, 'ERRORE', e.message); });
    p.on('console', m => { if (m.type() === 'error' || /PewPlay MP/.test(m.text())) console.log(n, m.text().slice(0, 200)); });
    await p.goto(url);
  }
  // il pulsante che apre l'online: id "btn-online" (convenzione dei giochi PewPlay)
  await host.click('#btn-online'); await host.click('.ppl-btn.primary');
  await host.waitForSelector('.ppl-code', { timeout: 10000 });
  const code = (await host.$eval('.ppl-code', e => e.textContent)).trim();
  await guest.click('#btn-online'); await guest.click('.ppl-box .ppl-btn:nth-of-type(2)');
  await guest.fill('.ppl-input', code); await guest.keyboard.press('Enter');
  await host.waitForTimeout(4000);
  const inLobby = async p => p.evaluate(() => !!document.querySelector('.ppl'));
  const ok = !(await inLobby(host)) && !(await inLobby(guest));
  await host.screenshot({ path: 'mp-host.png' }); await guest.screenshot({ path: 'mp-guest.png' });
  console.log(`codice ${code} · partita avviata: ${ok ? 'sì' : 'NO'} · collegamento diretto: ${noDirect ? 'disattivato' : 'previsto'} · errori: ${errors}`);
  await browser.close();
  process.exit(ok && !errors ? 0 : 1);
})();
