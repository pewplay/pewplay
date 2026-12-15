# Controllo degli angoli arrotondati

Molti telefoni hanno angoli arrotondati (fino a circa 55 px CSS): quello che il gioco disegna negli angoli può essere tagliato.
`corner-check.py` guarda uno screenshot e segnala i pixel disegnati nella parte di angolo che un telefono con raggio 55 px non mostra.

```bash
python3 tools/corner-check/corner-check.py screenshot.png [raggio]
# ok                      → niente negli angoli
# TAGLIATO alto-sx:120    → in quell'angolo c'è qualcosa (numero di pixel)
```

Usalo sugli screenshot di menu e partita a 390×844, 320×568 e 844×390, in chiaro e scuro. Uno sfondo a tutto schermo che continua oltre l'angolo (cielo, stelle, righe decorative) può dare "TAGLIATO" senza essere un problema: guarda l'angolo ingrandito prima di correggere. Testi, pulsanti, punteggi, comandi e bordi del campo invece non devono mai finire lì.
