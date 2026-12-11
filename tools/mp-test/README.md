# Prova del multiplayer senza rete

`fake-firebase.js` è un finto SDK Firebase (app, auth anonima, Realtime Database) che tiene i dati in memoria e li condivide tra le pagine dello stesso browser. Con Playwright si intercettano le richieste a `https://www.gstatic.com/firebasejs/**` e si risponde con questo file: lobby, stanze, coda, eventi e anche il **collegamento diretto WebRTC** funzionano tra due pagine, senza internet.

```bash
cd cartella-che-contiene-il-gioco
python3 -m http.server 8766 &
node ../pewplay/tools/mp-test/online-test.cjs http://localhost:8766/air-hockey/index.html
node ../pewplay/tools/mp-test/online-test.cjs http://localhost:8766/air-hockey/index.html --no-direct   # solo Firebase
```

Per misurare il lag (posizioni sui due schermi), rivincite e uscite di un giocatore, fai una **copia** del gioco con un piccolo hook `window.__test = { … }` e usa le stesse due pagine: vedi le regole in `pewplay-game-template/multiplayer/README.md`. Non mettere mai hook di test nel repo del gioco.
