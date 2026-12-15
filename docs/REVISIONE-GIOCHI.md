# Revisione di tutti i giochi PewPlay — manuale per ogni esecuzione

Questo file guida l'attività programmata che sistema i giochi **a gruppi**. Ogni esecuzione parte
senza memoria delle precedenti: legge questo manuale e lo stato con `tools/revisione/stato.py` (branch `preview`
del repo `pewplay/pewplay`), lavora sui prossimi giochi, salva i risultati e aggiorna il file di stato.

## Come lavorare spendendo pochi token (decisione del proprietario, 13/12)

- **Il coordinatore** (l'esecuzione programmata) legge solo questo file, NON il file di stato intero né i README del
  template: usa `python3 tools/revisione/stato.py prossimi 5` (e `stato.py set …` per aggiornarlo).
- **Un sotto-agente per gioco**, tutti in parallelo nello stesso messaggio, con prompt corto: "leggi
  `docs/REVISIONE-BRIEF.md` e sistema `<repo>`; porta http `877N`" + le 2–3 righe del gioco prese da `stato.py prossimi`
  (why, notes) e da "Cosa fare per tipo". Non ripetere nel prompt le regole: stanno nel brief. Il coordinatore non
  rifà i controlli dei sotto-agenti (gli basta `git log origin/preview -1` per vedere autore e push).
- **Strumenti** in `tools/revisione/` (output corto): `controlli.sh` (node --check, check-game, grep terzi/rete,
  licenze, commit), `scatti.cjs prova` (tutte le misure e i due temi, errori, scorrimento, angoli → **un foglio PNG**
  da guardare invece di decine di screenshot), `scatti.cjs immagini` (cover/screenshot/preview dalla ricetta
  `tools/revisione/ricette/<repo>.json`), `licenze.py` (LICENSE, LICENSE-ASSETS, CREDITS.md, README.md).
- **Prima di scegliere i giochi** usa `python3 tools/revisione/stato.py accesso 5`: prova il push con `gh` e salta da
  solo i repo non scrivibili (annotali `todo` con "repo non autorizzato (data)" come al punto 2b).
- **Pezzi comuni** in `tools/pezzi/` (bandiere `flagart.js`, dizionario `dizionario/dict.js`, e quelli che verranno:
  carte, dadi…): si copiano nei giochi, non si riscrivono; un pezzo nuovo riusabile si aggiunge lì (vedi il README).
- **Modello dei sotto-agenti:** per i lavori semplici (giro delle immagini, giochi con solo licenze/testi/ritocchi
  della UI) usa `model: "sonnet"`; riscritture, multiplayer e latenza col modello predefinito.
- Leggere i file a pezzi (`grep -n`, `sed -n a,bp`), mai stampare file grandi (dizionari, bandiere, minificati);
  riusare il codice già scritto per giochi simili (es. `flagart.js` dei quiz, `dict.js` di letter-grid, l'aggancio
  alla lobby di un gioco già fatto) invece di riscriverlo.

## Obiettivo (richiesto dal proprietario)

1. **Tutto deve essere di PewPlay**: codice, grafica, suoni, font e testi originali. Niente che richieda
   di citare qualcun altro. Se un gioco o un suo pezzo viene da terzi (anche con licenza libera), si
   **riscrive da zero** — non si cita.
2. **Grafica pulita, chiara e integrata con il sito** (decisione del proprietario, 11–12/12): segui la
   sezione **"Interfaccia e grafica"** del `README.md` di `pewplay-game-template@preview` e copia la
   cartella `ui/` (`pewplay-ui.css` + `pewplay-theme.js`). **Modello da imitare: `air-hockey@preview`**
   (approvato dal proprietario). In breve:
   - **Schermata iniziale a schede** (`pp-start`): icona SVG, titolo, una frase, una scheda `pp-mode` per
     ogni modo di giocare (disegnino SVG, titolo, frase, opzioni `pp-seg`, UN pulsante viola). Sul
     telefono deve stare in una schermata senza scorrere (390×844, 360×640, 320×568, 844×390).
   - **Pausa / fine / attesa**: pannello piccolo `pp-panel`, sempre uguale (icona, stato in piccolo,
     nome del gioco, frase, pulsanti impilati, uno viola). "Main menu" torna alla schermata iniziale.
   - **Tema chiaro e scuro come il sito** (`pewplay-theme.js`, variabili `--pp-*`; nel canvas due
     palette cambiate sull'evento `pewplay-theme`). Prova sempre i due temi.
   - **Campo di gioco**: tenere ciò che funziona (il proprietario preferisce non stravolgere il campo
     se è già bello), pulirlo: forme piene, poche linee sottili, niente texture rumorose, bagliori,
     ombre sfalsate, titoli a gradiente, font "a tema". Niente `art.js`.
   - **Contrasto ≥ 4.5:1**: mai testo scuro su scuro o bianco su colori chiari; viola pulsanti `#6a4af0`.
   - Giochi con `kit.js`: sostituisci il menu del kit con `pp-start` + `pp-panel` come in
     `air-hockey` (il kit può restare per canvas, loop e audio). Già fatti con il vecchio stile da
     riallineare: `2048`, `skull-match`, `alien-wave`, `area-claim` (+ i 9 kit con solo il contrasto
     sistemato: `arena-survivor` … `snake`).
3. **Usabilità e accessibilità** (punto 11 di "Interfaccia e grafica" nel README del template: P1/P2
   riconoscibili anche senza colori, `prefers-reduced-motion`, menu e pannelli da tastiera con focus visibile): comandi da tastiera, mouse e touch (Pointer Events, bersagli ≥ 44 px), pausa con
   `visibilitychange`, schermate di inizio / pausa / fine dentro la pagina, nessun `alert()`. Spazio e
   frecce non devono attivare pulsanti dell'interfaccia del gioco (usa `preventDefault` e togli il focus
   dai pulsanti dopo il clic).
3b. **Comandi sul telefono** (decisione del proprietario, 12/12): nei giochi in tempo reale lo swipe da
   solo non basta. Segui il punto 9 di "Interfaccia e grafica" nel README del template: croce direzionale
   (o levetta) e pulsanti disegnati a schermo, solo col touch, in uno spazio riservato che non copre mai il
   campo. **Usa bene lo spazio**: prova le disposizioni possibili e tieni quella che lascia il campo più
   grande (il campo prende tutto lo spazio rimasto). **In "2 players" i comandi dei due giocatori stanno
   tutti e due sotto, P1 a sinistra e P2 a destra** (in orizzontale anche ai due lati del campo), mai uno
   sopra e uno sotto; colore del giocatore ben visibile, due dita insieme. Modelli (`preview`): `snake`,
   `blast-maze`, `alien-wave`. Prova a 390×844, 320×568, 844×390 e 768×1024 con touch, e due tocchi
   contemporanei (CDP `Input.dispatchTouchEvent`). Se trovi un gioco "done" in tempo reale che si comanda
   solo con swipe o trascinando sul campo, o con i comandi in posti che sprecano spazio, rimettilo
   `in-progress`.
3c. **Margini dal bordo dello schermo** (decisione del proprietario, 12/12): sul telefono niente tocca il
   bordo. Punto 10 di "Interfaccia e grafica" nel README del template: campo, punteggio e scritte a ≥ 16 px
   dai bordi, comandi a schermo a ≥ 24 px dai lati e ≥ 26 px dal fondo con 14 px dal campo, pulsanti in alto
   a 12 px, più `env(safe-area-inset-*)`. Modelli: `snake`, `blast-maze`, `alien-wave` (`preview`).
   **Angoli arrotondati** (fino a ~55 px): negli angoli solo sfondo; la barra in alto (punteggio a sinistra,
   pausa/audio a destra) a 24 px dai lati e 16 px dall'alto; copia l'ultima `ui/pewplay-ui.css` (margine del
   menu). Controllalo negli screenshot a 390×844, 320×568 e 844×390 in **ogni** gioco che sistemi, anche con
   `python3 tools/corner-check/corner-check.py <screenshot>` (lo sfondo a tutto schermo può essere segnalato
   senza problemi: guarda l'angolo ingrandito).
   Controlla anche il gioco **dentro la pagina del sito** (barra del sito in alto con indietro, tema e schermo
   intero; barra sotto il gioco), in verticale, in orizzontale e **a schermo intero**, dove gli angoli del
   gioco sono quelli dello schermo: `node tools/page-preview/page-preview.mjs ../<gioco> /tmp/pagina`, poi
   servi la cartella e apri `/`. La barra del sito sta già a 24 px dai lati sui dispositivi touch
   (`src/assets/site.css`, sezione "Angoli arrotondati dei telefoni"): non riportarla a 12 px.
4. **Multiplayer** dove ha senso (campo `"multiplayer": true` nel file di stato): online con il modulo
   comune di `pewplay-game-template@preview` → cartella `multiplayer/` (lobby `PewPlayLobby.open({ …,
   gameTitle })`, stanza con codice, partita pubblica, **nessuna chat**). Il gioco resta giocabile
   offline. Copia sempre l'ultima versione di `multiplayer/` (`pewplay-mp.js` ≥ 1.3.0); se trovi giochi con una
   copia vecchia, aggiornala.
   **Giochi in tempo reale** (decisione del proprietario, 13/12): usano **`multiplayer/pewplay-net.js`** (modulo
   comune: orario e numero dei messaggi, età vera, ritmo 60/30 al secondo, jitter/persi, ping, riquadro di rete con
   `Ctrl + Alt + Shift + N`, sonde) e seguono **"Giochi in tempo reale"** in `multiplayer/README.md`. Punti che
   contano di più: **il proprio pezzo segue il puntatore nello stesso fotogramma** (vietato `x += (tx - x) * dt * 30`
   sul proprio pezzo e le interpolazioni a costante fissa su pezzo avversario e palla), palla prevista in locale con la
   stessa fisica, colpi decisi da chi li fa, loop a passo fisso. Prima si toglie il ritardo dal codice e si misura;
   **non** si alza la frequenza oltre 60/s e non si aggiunge TURN per la velocità. Prove: `tools/mp-test/online-test.cjs`
   (con e senza `--no-direct`) **e** `tools/mp-test/lag-test.cjs` (comando locale + rete simulata 0/50/100/150 ms,
   senza hook: usa le sonde `net.probe`); numeri prima/dopo nel commit e nelle `notes`.
4a. **Latenza dei giochi già fatti** (proprietario, 13/12: si sente ritardo anche col collegamento diretto).
   Riaperti `in-progress`, da fare per primi: `air-hockey` (è il modello: nell'esecuzione il suo sotto-agente parte
   insieme a quelli dei giochi `todo`; `ping-pong-multiplayer` e `beach-volley` partono quando `air-hockey` è pushato e
   copiano da lui). Per questi il lavoro è **solo** rete e comandi: passare a `pewplay-net.js` 1.0.0 e
   `pewplay-mp.js` 1.3.0, togliere gli inseguimenti, aggiungere le sonde, lag-test prima/dopo; niente restyling né
   immagini nuove. Negli altri giochi in tempo reale già fatti (`blast-maze`, `snake`, `area-claim`, `block-drop`)
   controlla il proprio pezzo e gli inseguimenti quando li tocchi; se c'è ritardo, riaprili.
4b. **Giochi 1 contro 1: sempre tre modi.** Ogni gioco che si può giocare in due, uno contro l'altro (sport, giochi da tavolo, carte, duelli, a turni o in tempo reale), deve offrire **sempre**:
   1. **vs Computer** (con livelli), se il gioco lo permette;
   2. **2 giocatori in locale** sullo stesso dispositivo: metà schermo ciascuno o tastiere diverse nei giochi in tempo reale; a turni passando il dispositivo nei giochi a turni. Se ci sono carte o informazioni nascoste, tra un turno e l'altro mostra una schermata "Pass to Player 2" che copre il tavolo finché il giocatore non tocca "I'm ready";
   3. **Online** con il modulo comune `multiplayer/`: partita con **codice** da condividere, **entra con un codice** e **partita pubblica** (Quick match). La lobby `PewPlayLobby.open` le offre già tutte e tre.
   
   Nella schermata iniziale sono tre schede separate ("vs Computer", "2 players", "Online"). Vale anche se nel file di stato `multiplayer` è `false`. In `game.json`: `"playMode": "Both"`, tag `"multiplayer"` e una FAQ sul gioco online e una sul gioco in due sullo stesso dispositivo.
   Modelli: `air-hockey` (tempo reale), `snake` (da soli + duello, croci separate) e `scopa` (a turni, carte nascoste). Se trovi un gioco per due già "done" senza uno dei tre modi, rimettilo `in-progress`.
4c. **Anche i giochi "da soli" che hanno una versione a sfida naturale** (decisione del proprietario, 12/12,
   esempio `snake`): duello sullo stesso campo (snake, area-claim), versus con campi affiancati (block-drop),
   gara 1 contro 1 (retro-racer), stessa partita con seme comune e chi fa più punti (whack-a-mole, tap-tiles,
   math-sprint, times-tables, quiz, word-search), a turni (clay-shooting, free-throw, color-echo, hangman,
   code-breaker, word-guess, sette-e-mezzo). Per questi il file di stato ha `multiplayer: true` e nel campo
   `why` la sfida da fare. Si tengono i modi da soli che già ci sono **e** si aggiungono le tre schede
   della regola 4b. Se lavorando su un altro gioco vedi che una sfida a due ha senso, falla anche tu e
   segnalo nelle `notes`.
5. **SEO**: NON cambiare il nome del repo (= indirizzo) né il `title` se il gioco resta lo stesso.
   Aggiorna `description`, `about`, `howToPlay`, `controls`, `tips`, `faq` perché descrivano il gioco
   com'è dopo le modifiche (in inglese, regole del README del template). Multiplayer: `"playMode":
   "Both"` (o `"MultiPlayer"`), tag `"multiplayer"`, una FAQ sul gioco online.

## Regole fisse

- Lavora **solo sul branch `preview`** di ogni repo (crealo da `main` se manca). **Mai** push su `main`,
  mai force push, mai cancellare branch o repo. Il merge su `main` lo decide il proprietario alla fine.
- Commit con autore e committer `PewPlay <contact@pewplay.com>`
  (`git config user.name PewPlay; git config user.email contact@pewplay.com`). **Nessuna** riga
  `Co-Authored-By` o firma di Claude nei messaggi. Messaggi in italiano. Aggiungi `[skip ci]` ai commit
  dei giochi (il sito di anteprima si ricostruisce una volta alla fine dell'esecuzione).
- Per scrivere in un repo: `add_repo` con `access: "push"`, poi clona come indicato dalla risposta.
- Mai chat o testo libero tra giocatori. Mai richieste di rete esterne. Eccezioni, solo nel
  multiplayer: SDK Firebase da gstatic.com e server STUN pubblici gratuiti (Google, Cloudflare) per il
  collegamento diretto (approvato dal proprietario il 12/12). Niente moduli ES: script classici, il gioco deve aprirsi anche
  con doppio clic da `index.html`.
- Non mettere segreti nei repo. La config web Firebase in `multiplayer/firebase-config.js` non è un
  segreto.

## Cosa fare per tipo (`kind` nel file di stato)

### `original` — gioco originale PewPlay
1. Restyling grafico proprio (vedi Obiettivo 2) e correzioni di usabilità/bug che trovi giocando.
2. Se `licenses_done` è `false`: copia `LICENSE` e `LICENSE-ASSETS` dal template, scrivi `CREDITS.md`
   e `README.md` come in `tools/apply-ownership.py` (`build_files`), oppure usa quella funzione.
3. Multiplayer se `multiplayer: true`.
4. **Immagini: falle subito, a gioco finito** (decisione del proprietario, 13/12): vedi "Immagini". Poi
   `images_done: true` nel file di stato.

### `original-pieces` — originale con un pezzo di terzi
- `capitals-quiz`, `flag-quiz`: togli `flags/` (flag-icons, MIT) e disegna le bandiere in codice
  (geometrie semplici: bande, croci, cerchi, stelle) per tutti i paesi usati; se una bandiera è troppo
  complessa, togli quel paese dal quiz.
- `letter-grid`, `word-hive`, `word-ladder`, `word-scramble`: il dizionario viene da hunspell (richiede
  attribuzione). Sostituiscilo con `tools/pezzi/dizionario/dict.js` (fatto per letter-grid, stessa API); se
  manca qualche parola utile, aggiungila alle liste in `tools/pezzi/dizionario/words/`, rigenera con `build-dict.py`
  e ricopia in tutti i giochi di parole. Niente nomi propri né parole volgari.
- Poi come `original`.

### `rewrite` — derivato da terzi o senza fonte
Riscrivi **da zero**: nuovo `index.html`, `style.css`, `game.js` e grafica/suoni generati in codice.
**Non** copiare né parafrasare il codice originale riga per riga: leggi il `game.json` e gioca
l'originale per capire regole e sensazione, poi scrivi una tua implementazione. Le meccaniche di gioco si
possono tenere; codice, immagini, suoni, testi e nomi di personaggi no. Cancella tutti i file del
vecchio gioco (comprese le cartelle `assets/`, `js/`, font, `PEWPLAY-ADAPTATION.md`, vecchie LICENSE di
terzi). Poi licenze PewPlay + `CREDITS.md` + `README.md` come per gli originali. Rifai subito le immagini (vedi
"Immagini"): quelle vecchie mostrano il gioco di terzi. Mantieni `title` e slug; aggiorna i testi di `game.json`.

### `special`
- `ping-pong-multiplayer`: riscrivi un ping pong originale con modalità contro il computer, 2 giocatori
  sullo stesso schermo e **online** con il modulo comune (codice + partita pubblica). Host autoritativo
  per palla e punteggio, 15–20 aggiornamenti/s con interpolazione. Togli il vecchio Firebase
  `ping-pong-masone`. Il vecchio "due schermi affiancati" può restare come idea solo se lo rifai tu.
- `dino`: riscrivi codice e grafica (niente sprite né codice Chromium): un runner a scorrimento con un
  dinosauro disegnato da te, stile proprio. Stesso slug `dino`, titolo "T-Rex Dino", stessi comandi.
- `Pac-Man`: gioco a labirinto **originale**, titolo **"Maze Muncher"**, personaggi, labirinti, suoni e
  nomi nuovi (niente "Pac", niente fantasmi con i nomi/colori dell'originale, niente frutti dell'arcade).
  Il repo va rinominato in `maze-muncher` **dal proprietario** (da qui non si può): annotalo in `notes`.
  Nel repo `pewplay` su `preview` aggiungi a `public/_redirects`:
  `/pac-man/* /maze-muncher/:splat 301` e `/Pac-Man/* /maze-muncher/:splat 301`.
- `solitario-google`: su `preview` metti `"draft": true` in `game.json` e lascia il resto (codice di
  Google: non va più pubblicato). In `pewplay/public/_redirects` su `preview`:
  `/solitario-google/* /solitario/ 301`. Annota in `notes` che il repo può essere archiviato dopo il merge.
- `solitario`: riscrittura completa di un Klondike originale (vedi `rewrite`).
- `2048`, `2048-with-save`, `2048-with-ai`: riscrivi un 2048 tuo (stile proprio per ognuno):
  `2048-with-save` con salvataggio automatico della partita, `2048-with-ai` con un suggeritore/autoplay
  scritto da te (expectimax semplice). Niente codice di Gabriele Cirulli.

## Controlli prima di ogni push (obbligatori)

1. `bash tools/revisione/controlli.sh ../<gioco>` → "CONTROLLI OK" (node --check, check-game, grep, licenze).
2. `node tools/revisione/scatti.cjs prova ../<gioco>` (con la ricetta del gioco): nessun problema segnalato e
   **guarda i due fogli** (schermata iniziale e partita/pausa a 1280×720, 390×844, 320×568, 844×390, chiaro e
   scuro): si vede tutto, niente scorre, contrasto ≥ 4.5:1. Apri un singolo screenshot solo se nel foglio
   qualcosa non è chiaro. Prova a mano (script brevi) solo ciò che il foglio non mostra: fine partita, tap,
   comandi touch.
3. Multiplayer: `node tools/mp-test/online-test.cjs <url>` e con `--no-direct` (vedi `tools/mp-test/`). La prova
   completa con hook (copia del gioco) solo per i giochi in tempo reale o se online-test fallisce.
4. Immagini fatte e guardate nel foglio (vedi "Immagini").
5. I commit che cambiano solo file `.md` non ricostruiscono l'anteprima: in quel caso lanciala a mano
   (`gh api -X POST repos/pewplay/pewplay/actions/workflows/deploy.yml/dispatches -f ref=preview -f 'inputs[target]=preview'`).

## Ogni esecuzione

1. Clona `pewplay/pewplay` (push), `git checkout preview`, leggi questo file e `python3 tools/revisione/stato.py conta`.
2. Se tutti i giochi sono `done` ma qualcuno ha ancora `images_done: false` (giochi fatti prima del 13/12): fai il
   giro delle immagini (vedi "Immagini"), fino a 10 giochi per esecuzione, prima i `rewrite`, un sotto-agente
   leggero per gioco. Quando le immagini sono
   tutte fatte, passa al punto seguente.
2a. Se tutti i giochi sono `done` e hanno `images_done: true`: lancia la build dell'anteprima (Actions → Deploy → workflow_dispatch,
   target preview, oppure `gh workflow run deploy.yml --ref preview -f target=preview` se il workflow lo
   accetta), controllala, invia al proprietario un riepilogo (giochi fatti, note, cosa deve fare lui:
   rinominare `Pac-Man`, lanciare `tools/apply-ownership.py` per il campo Website, poi il merge) e fermati
   senza fare altro.
2b. **Repo non scrivibili.** Se il push di un gioco viene rifiutato perché il repo non è autorizzato
   per l'attività, non insistere: lascia quel gioco `todo` con la nota "repo non autorizzato (data)" e
   passa al successivo nell'ordine del file. Se in questa esecuzione nessun gioco rimasto è scrivibile,
   non cambiare nulla e manda al proprietario una notifica: deve ricreare l'attività da una chat con
   **tutti** i repo dei giochi collegati in scrittura.
3. Altrimenti `python3 tools/revisione/stato.py accesso 5` (prima quelli `in-progress`). `stato.py set a,b,c,d,e
   status=in-progress`, commit e push del file di stato.
4. Un sotto-agente per gioco, in parallelo (vedi "Come lavorare spendendo pochi token"): lavoro → controlli →
   immagini → commit → push su `preview`. Poi il coordinatore, per ogni gioco riuscito: `stato.py set <repo>
   status=done licenses_done=true images_done=true "notes=…"` (1–2 righe: cosa è cambiato, cosa resta), un solo
   commit e push del file di stato.
   Se un gioco non si riesce a finire, lascialo `in-progress` con una nota precisa: la prossima
   esecuzione riparte da lì.
5. A fine esecuzione: se hai cambiato qualcosa nel repo `pewplay` o in almeno un gioco, avvia una build
   dell'anteprima (push di un commit senza `[skip ci]` sul file di stato basta: il sito si ricostruisce
   ai push su `preview`). Invia un breve riepilogo al proprietario con SendUserMessage.

## Immagini

Decisione del proprietario (13/12): **ogni gioco ha le sue immagini nuove appena è sistemato**, nello stesso lavoro
(prima del commit). I giochi fatti prima del 13/12 con `images_done: false` si rifanno nel giro finale (punto 2 di
"Ogni esecuzione"). Sul branch `preview` del gioco:
1. Scrivi la ricetta `tools/revisione/ricette/<repo>.json` nel repo `pewplay` (formato in testa a
   `tools/revisione/scatti.cjs`: passi per entrare in partita e per ogni immagine) e lancia
   `node tools/revisione/scatti.cjs immagini ../<gioco>`: scrive `cover.png` 1280×720, `screenshots/1.png`…`3.png`
   1280×720 e `preview.png` 512×512 dal gioco vero. Momenti di partita belli e diversi (non la schermata iniziale
   vuota), almeno uno in tema scuro; nei giochi per due uno screenshot del duello. `preview.png` è un'icona: soggetto
   al centro (usa `ritaglio`), niente testo. Togli i vecchi `cover.jpg` e screenshot in più e i riferimenti in
   `game.json`.
2. Guarda il foglio `foglio-immagini.png`; se un'immagine è brutta o vuota correggi la ricetta e rilancia.
3. Le immagini vanno nello stesso commit del gioco. La ricetta la committa il coordinatore insieme al file di stato
   (i sotto-agenti la lasciano non committata in `pewplay/tools/revisione/ricette/`).
