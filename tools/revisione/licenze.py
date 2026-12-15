#!/usr/bin/env python3
"""Scrive LICENSE, LICENSE-ASSETS, CREDITS.md e README.md PewPlay in un gioco (stessi testi di apply-ownership.py).
Uso: python3 tools/revisione/licenze.py ../<gioco>     (rilancialo dopo aver aggiornato game.json)"""
import importlib.util, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('own', os.path.join(here, '..', 'apply-ownership.py'))
own = importlib.util.module_from_spec(spec); spec.loader.exec_module(own)
g = os.path.abspath(sys.argv[1]); name = os.path.basename(g)
game = json.load(open(os.path.join(g, 'game.json'), encoding='utf-8'))
lic = open(os.path.join(here, '..', 'license-files', 'LICENSE'), encoding='utf-8').read()
ass = open(os.path.join(here, '..', 'license-files', 'LICENSE-ASSETS'), encoding='utf-8').read()
files = own.build_files(name, game, lic, ass)
for path, text in (files.items() if isinstance(files, dict) else files):
    with open(os.path.join(g, path), 'w', encoding='utf-8') as f: f.write(text)
    print('scritto', path)
