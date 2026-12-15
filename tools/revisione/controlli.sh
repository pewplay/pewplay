#!/usr/bin/env bash
# Controlli rapidi prima del push, output corto. Uso: bash tools/revisione/controlli.sh ../<gioco>
# 1) node --check su ogni JS  2) check-game.js (solo righe utili)  3) grep di nomi di terzi
# 4) Google/gstatic/Firebase/STUN solo dentro multiplayer/  5) file da togliere (art.js, PEWPLAY-ADAPTATION.md, flags/…)
G="$(cd "${1:?cartella del gioco}" && pwd)"; ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; ok=1
while IFS= read -r f; do node --check "$f" 2>/dev/null || { echo "JS ERRATO: $f"; ok=0; }; done < <(find "$G" -name '*.js' -not -path '*/.git/*' -not -path '*/node_modules/*')
out="$(cd "$ROOT" && node src/check-game.js "$G" 2>&1)"
echo "$out" | grep -E 'ERR|ERRORE|WARN|AVVISO|Risultato' | head -20
echo "$out" | grep -q 'pronto per PewPlay' || ok=0
T='cirulli|gabrielecirulli|chromium|namco|pac-?man|hunspell|flag-icons|lipis|codepen\.io|js13k|itch\.io|opengameart|freesound|kenney|fonts\.googleapis'
h="$(grep -rIilE "$T" "$G" --exclude-dir=.git --exclude-dir=multiplayer --exclude=game.json --exclude='*.md' 2>/dev/null)"
[ -n "$h" ] && { echo "TERZI? (controlla): $h"; grep -rIoiE "$T" $h | sort | uniq -c | head; }
n="$(grep -rIlE 'gstatic\.com|firebaseio|firebasedatabase|stun:|googleapis\.com' "$G" --exclude-dir=.git --exclude-dir=multiplayer --exclude='*.md' --exclude=game.json 2>/dev/null)"
[ -n "$n" ] && { echo "RETE fuori da multiplayer/: $n"; ok=0; }
for x in art.js PEWPLAY-ADAPTATION.md LICENSE.txt flags js/game_manager.js; do [ -e "$G/$x" ] && echo "DA TOGLIERE? $x"; done
for x in LICENSE LICENSE-ASSETS CREDITS.md README.md ui/pewplay-ui.css ui/pewplay-theme.js; do [ -e "$G/$x" ] || { echo "MANCA $x"; ok=0; }; done
[ -d "$G/.git" ] && grep -q "Co-Authored-By" <(git -C "$G" log -5 --format=%B) && { echo "COMMIT con Co-Authored-By"; ok=0; }
[ $ok = 1 ] && echo "CONTROLLI OK" || { echo "CONTROLLI FALLITI"; exit 1; }
