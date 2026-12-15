# Pezzi comuni dei giochi PewPlay

Codice e dati originali PewPlay da **copiare** nei giochi che ne hanno bisogno, invece di riscriverli (meno lavoro,
stesso aspetto ovunque). Questa è la copia di riferimento: se migliori un pezzo dentro un gioco, riportalo qui.

| Pezzo | Cosa fa | Usato da |
|---|---|---|
| `flagart.js` | bandiere disegnate in codice: `FlagArt.countries`, `has(code)`, `svg(code)`, `ratio(code)` | capitals-quiz, flag-quiz |
| `dizionario/dict.js` | parole inglesi comuni per i giochi di parole (stessa API del vecchio dict.js) | letter-grid; da usare in word-hive, word-ladder, word-scramble, hangman, word-guess, word-search |
| `dizionario/words/`, `build-dict.py` | liste scritte a mano e generatore di `dict.js` (non pubblicarli nei giochi) | |
| `multiplayer/` (nel template) | lobby, stanze, collegamento diretto, `pewplay-net.js` per il tempo reale | tutti i giochi online |

Quando un gioco crea un pezzo riusabile nuovo (mazzo di carte disegnato in codice, dadi, tavoliere, timer…),
copialo qui con una riga in questa tabella: il primo gioco di carte rifatto crea `carte.js`.
