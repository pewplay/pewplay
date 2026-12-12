# Anteprima locale della pagina di un gioco

`page-preview.mjs` crea la pagina del gioco come sul sito (barra in alto con indietro/tema/schermo intero, gioco, barra sotto) usando le funzioni di `src/render`, senza la build completa. Serve per controllare su telefono, con Playwright, come stanno insieme la barra del sito e il gioco (anche a schermo intero) e per il controllo degli angoli (`tools/corner-check`).

```bash
node tools/page-preview/page-preview.mjs ../snake /tmp/pagina
cd /tmp/pagina && python3 -m http.server 8767   # apri http://localhost:8767/ e tocca Play
```
