# Brief per il sotto-agente che sistema UN gioco

Lavori da solo, nessuno ti guarda: non fare domande. Repo già clonati in `/home/claude/<repo>` (o dove dice il
coordinatore), push permesso. Rete: solo GitHub, niente pip/npm install. **Risparmia token**: leggi i file a pezzi
(`grep -n`, `sed -n a,bp`), non stampare file grandi, guarda i fogli riassuntivi invece dei singoli screenshot,
niente riassunti lunghi tra un passo e l'altro.

## Leggi (solo questo)
1. `pewplay/docs/REVISIONE-GIOCHI.md`: sezioni "Obiettivo", "Regole fisse", il tuo tipo in "Cosa fare per tipo",
   "Controlli prima di ogni push", "Immagini".
2. Template `pewplay-game-template` (branch `preview`): README.md punti 1–10 di "Interfaccia e grafica" e, se il gioco
   è per due, "Giochi per due" + `multiplayer/README.md` (le parti sul tuo tipo di gioco: a turni / tempo reale).
3. Modello `air-hockey@preview`: `index.html` e `style.css` interi; di `game.js` solo le funzioni che ti servono
   (`grep -n "function "`). Se il gioco somiglia a uno già fatto (stato: `python3 pewplay/tools/revisione/stato.py
   vedi <repo>`), riusa il suo codice invece di riscriverlo.
   Pezzi pronti da copiare: `pewplay/tools/pezzi/` (bandiere, dizionario…; README lì). Accessibilità: punto 11 di
   "Interfaccia e grafica" (P1/P2 anche senza colori, `prefers-reduced-motion`, tastiera e focus visibile).

## Git
- `git checkout preview` (se manca, crealo da main), `git pull --ff-only`.
- `git config user.name PewPlay; git config user.email contact@pewplay.com` — autore e committer PewPlay.
- Commit in italiano con `[skip ci]`, **nessuna** riga Co-Authored-By né firma. Push solo `git push origin preview`.
  Mai main, mai force push, mai cancellare branch/repo, mai merge.
- Nel repo `pewplay` non committare: puoi solo usarne gli strumenti e scrivere la ricetta
  `tools/revisione/ricette/<repo>.json` (la committa il coordinatore). Non toccare altri giochi.

## Regole di contenuto
- Tutto originale PewPlay: niente codice, grafica, suoni, font, testi o nomi di terzi; ciò che non è originale si
  riscrive da zero (non parafrasare il vecchio codice). Grafica e suoni in codice (SVG/canvas/WebAudio).
- Niente rete esterna (solo in `multiplayer/`: SDK Firebase da gstatic.com e STUN Google/Cloudflare). Script classici,
  si apre con doppio clic. Niente alert/confirm/prompt, niente chat. localStorage con prefisso del gioco.
- UI: copia `ui/` (e `multiplayer/` se c'è l'online) dal template preview; pp-start a schede, pp-panel unico per
  pausa/fine/attesa, tema chiaro/scuro, contrasto ≥ 4.5:1, viola `#6a4af0`, margini e angoli (punto 10), touch ≥ 44 px,
  Pointer Events, tastiera, pausa su visibilitychange, Spazio/frecce non attivano pulsanti.
- Giochi per due (regole 4b/4c): vs Computer (se possibile), 2 players in locale, Online con la lobby comune.
- `game.json`: slug e `title` invariati; aggiorna description (50–160 caratteri), about, howToPlay, controls, tips, faq
  (inglese). Per due: `"playMode": "Both"`, tag `multiplayer`, FAQ online e FAQ in due sullo stesso dispositivo.
- Licenze: `python3 pewplay/tools/revisione/licenze.py <gioco>` (dopo aver scritto game.json). Togli vecchie LICENSE di
  terzi, PEWPLAY-ADAPTATION.md, art.js ecc.

## Prima del push (in quest'ordine)
1. `bash pewplay/tools/revisione/controlli.sh <gioco>` → CONTROLLI OK.
2. Scrivi la ricetta (`partita`, `pausa`, `immagini`) e lancia `node pewplay/tools/revisione/scatti.cjs prova <gioco>
   --out <scratch>/<repo>`: guarda `foglio-start.png` e `foglio-gioco.png`, correggi, rilancia finché è a posto.
   Prove a mano solo per ciò che i fogli non mostrano (fine partita, tap, comandi touch, due dita).
3. Online: servi la cartella padre con `python3 -m http.server <porta assegnata>` e lancia
   `node pewplay/tools/mp-test/online-test.cjs http://localhost:<porta>/<repo>/index.html` con e senza `--no-direct`.
   Giochi in tempo reale: usa `multiplayer/pewplay-net.js` e segui "Giochi in tempo reale" di `multiplayer/README.md`
   (proprio pezzo nello stesso fotogramma, niente inseguimenti a costante fissa, palla prevista in locale, sonde
   `net.probe`), poi `node pewplay/tools/mp-test/lag-test.cjs <url>` (con la sezione `online` nella ricetta): numeri
   prima/dopo nel risultato.
4. `node pewplay/tools/revisione/scatti.cjs immagini <gioco> --out <scratch>/<repo>` e guarda `foglio-immagini.png`.
5. Commit unico (gioco + immagini), push su preview. Chiudi solo i server che hai avviato tu (per PID).
File temporanei solo nella cartella scratch che ti dà il coordinatore, mai nel repo.

## Cosa restituire (breve)
Hash del commit su preview (o "non pushato" e perché), 1–2 righe in italiano per `notes`, eventuali problemi che il
proprietario deve sapere. Niente elenco dei passi fatti.
