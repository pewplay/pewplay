# Prova del multiplayer senza rete

`fake-firebase.js` è un finto SDK Firebase (app, auth anonima, Realtime Database) che tiene i dati in memoria e li condivide tra le pagine dello stesso browser. Con Playwright si intercettano le richieste a `https://www.gstatic.com/firebasejs/**` e si risponde con questo file: lobby, stanze, coda, eventi e anche il **collegamento diretto WebRTC** funzionano tra due pagine, senza internet.

```bash
cd cartella-che-contiene-il-gioco
python3 -m http.server 8766 &
node ../pewplay/tools/mp-test/online-test.cjs http://localhost:8766/air-hockey/index.html
node ../pewplay/tools/mp-test/online-test.cjs http://localhost:8766/air-hockey/index.html --no-direct   # solo Firebase
```

Per misurare il lag (posizioni sui due schermi), rivincite e uscite di un giocatore, fai una **copia** del gioco con un piccolo hook `window.__test = { … }` e usa le stesse due pagine: vedi le regole in `pewplay-game-template/multiplayer/README.md`. Non mettere mai hook di test nel repo del gioco.

## Prova della latenza (giochi in tempo reale)

`lag-test.cjs` misura il ritardo senza hook, con le sonde di `multiplayer/pewplay-net.js` (`net.probe`):
comando locale (puntatore → proprio pezzo al fotogramma dopo, deve essere ~0) e differenza host/ospite di palla e
pezzi con rete simulata (ritardo ± jitter, persi sul canale veloce).

```bash
node ../pewplay/tools/mp-test/lag-test.cjs http://localhost:8766/<gioco>/index.html --delay 0,50,100,150 --jitter 20 --loss 2
```
I passi per avviare la partita dopo la lobby stanno in `tools/revisione/ricette/<gioco>.json` → `"online": {"host": […], "guest": […]}`.
