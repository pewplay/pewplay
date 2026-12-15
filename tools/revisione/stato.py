#!/usr/bin/env python3
"""Leggere e aggiornare docs/revisione-giochi.json senza aprirlo tutto.

  python3 tools/revisione/stato.py prossimi [N]          # i prossimi N giochi da fare (in-progress prima), compatti
  python3 tools/revisione/stato.py accesso [N]           # come prossimi, ma salta i repo senza push (prova con gh)
  python3 tools/revisione/stato.py conta                 # quanti per stato e quante immagini mancano
  python3 tools/revisione/stato.py vedi <repo>           # la voce di un gioco
  python3 tools/revisione/stato.py set <repo> chiave=valore ...   # es. status=done images_done=true "notes=..."
      valori true/false diventano booleani; più repo separati da virgola: set a,b,c status=in-progress
"""
import json, sys, os
P = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'revisione-giochi.json')

def load():
    with open(P, encoding='utf-8') as f: return json.load(f)

def save(d):
    with open(P, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1); f.write('\n')

def short(g):
    return (f"{g['repo']} | {g['status']} | {g['kind']} | mp={g.get('multiplayer')} | lic={g.get('licenses_done')} | img={g.get('images_done')}\n"
            f"  why: {g.get('why','')}\n  notes: {g.get('notes','')}")

def main(a):
    d = load(); G = d['games']
    if not a or a[0] == 'conta':
        from collections import Counter
        print(dict(Counter(g['status'] for g in G)), '| immagini mancanti:', sum(1 for g in G if not g.get('images_done')))
    elif a[0] == 'prossimi':
        n = int(a[1]) if len(a) > 1 else 5
        L = [g for g in G if g['status'] == 'in-progress'] + [g for g in G if g['status'] == 'todo']
        for g in L[:n]: print(short(g))
    elif a[0] == 'accesso':
        import subprocess
        n = int(a[1]) if len(a) > 1 else 5; ok = []; no = []
        for g in [g for g in G if g['status'] == 'in-progress'] + [g for g in G if g['status'] == 'todo']:
            if len(ok) >= n: break
            r = subprocess.run(['gh', 'api', f"repos/pewplay/{g['repo']}", '--jq', '.permissions.push'], capture_output=True, text=True)
            (ok if r.stdout.strip() == 'true' else no).append(g)
        for g in ok: print(short(g))
        if no: print('SENZA ACCESSO IN SCRITTURA (saltati):', ', '.join(g['repo'] for g in no))
    elif a[0] == 'vedi':
        for g in G:
            if g['repo'].lower() == a[1].lower(): print(json.dumps(g, ensure_ascii=False, indent=1))
    elif a[0] == 'set':
        repos = [r.lower() for r in a[1].split(',')]; kv = {}
        for s in a[2:]:
            k, v = s.split('=', 1)
            kv[k] = True if v == 'true' else False if v == 'false' else v
        hit = 0
        for g in G:
            if g['repo'].lower() in repos: g.update(kv); hit += 1
        if hit != len(repos): sys.exit(f'repo non trovati: trovati {hit} su {len(repos)}')
        save(d); print('ok', hit)
    else:
        print(__doc__)

main(sys.argv[1:])
