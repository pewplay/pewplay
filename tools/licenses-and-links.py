#!/usr/bin/env python3
"""
Licenze, crediti e link al sito in TUTTI i repo dei giochi (sul branch preview).

Per ogni gioco:
  - giochi originali PewPlay  → LICENSE (MIT, PewPlay) + LICENSE-ASSETS (CC BY 4.0)
  - giochi derivati da open source → la LICENSE originale resta com'è (è obbligatorio),
    PewPlay è aggiunto come autore delle modifiche, l'autore originale è citato
  - CREDITS.md: come citare il gioco, autori originali, file di terzi
  - README.md: titolo + link "Play on PewPlay" (https://www.pewplay.com/<slug>/)
  - campo "Website" del repo GitHub = link al gioco (solo con --apply e un token admin)

I giochi da riscrivere (REWRITE) vengono saltati: li sistemo a mano.
Il branch preview viene creato da main se non c'è; se c'è, il commit va sopra.
Il commit contiene [skip ci]: alla fine lancia UNA build dell'anteprima
(Actions → Deploy → Run workflow → preview).

Uso:
  python tools/licenses-and-links.py --dir ../giochi           # prova su cloni locali, non pusha
  python tools/licenses-and-links.py --dir ../giochi --apply   # commit + push su preview
  python tools/licenses-and-links.py --clone --apply           # clona da GitHub (serve GH_TOKEN)
  ... --only snake,tetris   per pochi repo

Token (GH_TOKEN): fine-grained, organizzazione pewplay, tutti i repo,
permessi Contents: Read and write, Administration: Read and write (per il campo Website).
"""
import argparse, json, os, re, subprocess, sys, urllib.request, urllib.error
from datetime import date
from pathlib import Path

ORG = 'pewplay'
SITE = 'https://www.pewplay.com'
SKIP = {'pewplay', '.github', 'pewplay-game-template'}
# Da riscrivere a mano (diritti non chiari o di terzi): lo script non li tocca.
REWRITE = {
    'Pac-Man', 'solitario-google', 'dino', 'ping-pong-multiplayer',
    '2048-with-ai', '90-Second-Minesweeper', 'Tower-of-Hanoi', 'angle', 'chess-ai', 'click-game',
    'color-collision', 'color-guess', 'coloron', 'cube-ninja', 'escape-from-earth', 'fishing',
    'lock-picking', 'match-the-color', 'sasso-carta-forbici', 'shooting-ball', 'solitario',
    'stacker', 'sudoku', 'tic-tac-toe', 'tower-blocks', 'train-puzzle',
}
# Origine nota ma senza file LICENSE nel repo: aggiungiamo la licenza originale.
KNOWN_ORIGIN = {
    '2048': {
        'license': 'MIT', 'holder': 'Copyright (c) 2014 Gabriele Cirulli',
        'credit': '"2048" by Gabriele Cirulli — https://github.com/gabrielecirulli/2048 (MIT License)',
    },
}
# Autori da citare quando la LICENSE non li dice chiaramente.
AUTHOR_OVERRIDE = {
    'catculus': ('Antti Haavikko', None),
    'cosmic-merge': ('the Goodluck project contributors', None),
    'web-crawler': ('kostik1337 and lampysprites', ['"Web Crawler" by kostik1337 and lampysprites, js13kGames 2020 — WTFPL',
                                                    'Reverb: freeverb, Copyright (c) Matt McKegg — MIT License']),
}
# File di terzi riconosciuti dentro giochi originali.
THIRD_PARTY_PATTERNS = [
    (r'^flags/', 'Flag images: "flag-icons" by Panayiotis Lipiridis — https://github.com/lipis/flag-icons (MIT License, see flags/LICENSE.txt)'),
    (r'(^|/)icons\.js$', 'Icons: Font Awesome Free by Fonticons, Inc. — https://fontawesome.com (CC BY 4.0)', 'fontawesome'),
    (r'(^|/)dict\.js$', 'English word list: hunspell en_US / SCOWL by Kevin Atkinson and contributors — http://wordlist.aspell.net (permissive license, see the SCOWL copyright notice)', 'hunspell'),
    (r'(^|/)jsfxr\.js$', 'Sound generator: jsfxr, Copyright 2010 Thomas Vian (Apache License 2.0)', 'thomas vian'),
    (r'(^|/)astar\.js$', 'A* path finding by Brian Grinstead (MIT License)', 'grinstead'),
    (r'(^|/)freeverb\.js$', 'Reverb: freeverb by Matt McKegg — https://github.com/mmckegg/freeverb (MIT License)', 'mckegg'),
    (r'(^|/)FONTS-LICENSE\.txt$', 'Font: Poppins by Indian Type Foundry — https://github.com/itfoundry/Poppins (SIL Open Font License 1.1)', 'poppins'),
]

TEMPLATE_DIR = Path(__file__).resolve().parent / 'license-files'
YEAR = date.today().year


def run(cmd, cwd, check=True):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if check and r.returncode:
        raise RuntimeError(f'{" ".join(cmd)}: {r.stderr.strip() or r.stdout.strip()}')
    return r.stdout.strip()


def read(p):
    try:
        return Path(p).read_text(encoding='utf-8', errors='ignore')
    except FileNotFoundError:
        return ''


def license_file(repo):
    for name in sorted(os.listdir(repo)):
        if re.match(r'(?i)^(license|licence|copying)(\.(txt|md))?$', name):
            return Path(repo) / name
    return None


def holders(text):
    out = []
    for line in text.splitlines():
        m = re.match(r'\s*(Copyright\b.*)$', line, re.I) or re.match(r'\s*(All other copyright.*held by.*)$', line, re.I)
        if m and not re.search(r'notice|holders|owner', line, re.I):
            out.append(m.group(1).strip())
    return out


def license_name(text):
    t = text[:600].lower()
    for key, name in (('isc license', 'ISC License'), ('apache license', 'Apache License 2.0'),
                      ('do what the', 'WTFPL'), ('mit license', 'MIT License'), ('permission is hereby granted', 'MIT License'),
                      ('gnu general public', 'GNU GPL')):
        if key in t:
            return name
    return 'see LICENSE'


def classify(repo, name):
    """original | derived | known | rewrite"""
    if name in REWRITE:
        return 'rewrite', None
    if name in KNOWN_ORIGIN:
        return 'known', None
    lf = license_file(repo)
    if not lf:
        return 'rewrite', None
    text = read(lf)
    hs = holders(text)
    is_pewplay = all(re.fullmatch(r'Copyright \(c\) \d{4}(-\d{4})?( PewPlay.*)?', h, re.I) for h in hs) if hs else True
    if license_name(text) == 'MIT License' and is_pewplay:
        return 'original', lf
    return 'derived', lf


def game_meta(repo, name):
    try:
        g = json.loads(read(Path(repo) / 'game.json') or '{}')
    except json.JSONDecodeError:
        g = {}
    slug = name.lower()
    return g.get('title') or name, g.get('description') or '', slug


def third_party(repo):
    found = []
    files = [str(p.relative_to(repo)).replace(os.sep, '/') for p in Path(repo).rglob('*') if p.is_file() and '.git' not in p.parts]
    for pat, credit, *needle in THIRD_PARTY_PATTERNS:
        for f in files:
            if re.search(pat, f):
                if needle and needle[0] not in read(Path(repo) / f)[:3000].lower():
                    continue
                if credit not in found:
                    found.append(credit)
    return found


def credits_md(kind, title, slug, orig_lines, extras):
    url = f'{SITE}/{slug}/'
    src = f'https://github.com/{ORG}/{slug_repo[slug]}'
    lines = [f'# Credits and licenses', '',
             f'**{title}** · play it free at **[{url}]({url})** · source: {src}', '']
    if kind == 'original':
        lines += ['| What | License |', '|---|---|',
                  '| Source code (HTML, CSS, JS) | [MIT](LICENSE) — © PewPlay |',
                  '| Original artwork, sounds and texts by PewPlay | [CC BY 4.0](LICENSE-ASSETS) |',
                  '| Third-party files | their own license, listed below |', '',
                  '## Using this game', '',
                  'You can use, modify and share this game, also commercially, as long as you **credit PewPlay** and keep the license files, for example:', '',
                  f'> Based on "{title}" by PewPlay — {url} · source: {src} (MIT / CC BY 4.0)', '',
                  '## Third-party files', '']
        lines += [f'- {e}' for e in extras] if extras else ['None: everything in this repository was made by PewPlay.']
    else:
        lines += ['## Original game', '',
                  'This game is an adaptation of an open-source game. The original authors keep their copyright, and the original license applies to the whole game, including the PewPlay changes:', '']
        lines += [f'- {l}' for l in orig_lines]
        lines += ['', '## PewPlay adaptation', '',
                  f'Responsive layout, touch controls, PewPlay integration and the page texts and images by [PewPlay]({SITE}), released under the same license as the original.', '',
                  '## Using this game', '',
                  'Follow the original license (see [LICENSE](LICENSE)): keep the copyright notices and credit both the original authors and PewPlay, for example:', '',
                  f'> "{title}" — original by {orig_short}, adapted by PewPlay — {url}', '']
        if extras:
            lines += ['## Other third-party files', ''] + [f'- {e}' for e in extras]
    return '\n'.join(lines).rstrip() + '\n'


def readme_md(existing, title, description, slug):
    url = f'{SITE}/{slug}/'
    link = f'▶ **[Play {title} on PewPlay]({url})** — free, in your browser, no download.'
    if existing and url in existing:
        return None
    if existing.strip():
        lines = existing.splitlines()
        i = 1 if lines and lines[0].startswith('# ') else 0
        lines[i:i] = (['', link, ''] if i else [f'# {title}', '', link, ''])
        return '\n'.join(lines).rstrip() + '\n'
    body = [f'# {title}', '', link, '']
    if description:
        body += [description, '']
    body += ['## License', '', 'See [CREDITS.md](CREDITS.md) for authors, licenses and how to credit this game.', '']
    return '\n'.join(body)


slug_repo = {}
orig_short = ''


def process(repo, name, apply, token):
    global orig_short
    kind, lf = classify(repo, name)
    if kind == 'rewrite':
        return 'saltato (da riscrivere)'
    title, description, slug = game_meta(repo, name)
    slug_repo[slug] = name
    extras = third_party(repo)
    changed = []

    def write(rel, content):
        p = Path(repo) / rel
        if read(p) != content:
            p.write_text(content, encoding='utf-8')
            changed.append(rel)

    if kind == 'original':
        write('LICENSE', read(TEMPLATE_DIR / 'LICENSE'))
        write('LICENSE-ASSETS', read(TEMPLATE_DIR / 'LICENSE-ASSETS'))
        if lf and lf.name != 'LICENSE':
            os.remove(lf); changed.append(f'-{lf.name}')
        write('CREDITS.md', credits_md('original', title, slug, [], extras))
    else:
        if kind == 'known':
            k = KNOWN_ORIGIN[name]
            text = read(TEMPLATE_DIR / 'LICENSE').split('-' * 20)[0]
            text = re.sub(r'Copyright \(c\).*', k['holder'] + f'\nCopyright (c) {YEAR} PewPlay (https://www.pewplay.com) — adaptation', text, count=1)
            write('LICENSE', text)
            orig = [k['credit']]
            orig_short = k['holder'].replace('Copyright (c) ', '').split(' ', 1)[-1]
        else:
            text = read(lf)
            hs = holders(text)
            orig = [f'{h} — {license_name(text)}' for h in hs] or [f'See {lf.name} — {license_name(text)}']
            named = [h for h in hs if re.match(r'(?i)copyright\s*(\(c\)|©)?\s*\d', h)] or hs
            orig_short = re.sub(r'^Copyright\s*(\(c\)|©)?\s*[\d\-, ]*', '', named[0], flags=re.I).strip() if named else 'the original authors'
            orig_short = re.split(r'\s+[-—(<]|,\s*\d', orig_short)[0].strip() or 'the original authors'
            if name.lower() in AUTHOR_OVERRIDE:
                orig_short, lines = AUTHOR_OVERRIDE[name.lower()]
                if lines: orig = lines
            if 'PewPlay' not in text:
                write(lf.name, text.rstrip() + f'\n\n-------------------------------------------------------------------------------\nPewPlay adaptation: Copyright (c) {YEAR} PewPlay (https://www.pewplay.com),\nreleased under the same license as above.\n')
        write('CREDITS.md', credits_md('derived', title, slug, orig, extras))

    rd = readme_md(read(Path(repo) / 'README.md'), title, description, slug)
    if rd:
        write('README.md', rd)

    if not changed:
        return f'{kind}: già a posto'
    if apply:
        run(['git', 'add', '-A'], repo)
        run(['git', '-c', 'user.name=PewPlay', '-c', 'user.email=contact@pewplay.com', 'commit', '-q', '-m',
             'Licenze, crediti e link a pewplay.com [skip ci]\n\n' + '\n'.join(f'- {c}' for c in changed)], repo)
        run(['git', 'push', '-q', 'origin', 'HEAD:preview'], repo)
        if token:
            set_homepage(name, f'{SITE}/{slug}/', token)
    return f'{kind}: ' + ', '.join(changed)


def set_homepage(name, url, token):
    req = urllib.request.Request(f'https://api.github.com/repos/{ORG}/{name}', method='PATCH',
                                 data=json.dumps({'homepage': url}).encode(),
                                 headers={'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json'})
    try:
        urllib.request.urlopen(req, timeout=30).read()
    except urllib.error.HTTPError as e:
        print(f'   (campo Website non aggiornato: HTTP {e.code})')


def prepare_preview(repo):
    """Mette il clone sul branch preview (da origin/preview se esiste, altrimenti da main)."""
    has = run(['git', 'ls-remote', '--heads', 'origin', 'preview'], repo, check=False)
    if has:
        run(['git', 'fetch', '-q', '--depth', '20', 'origin', 'preview:refs/remotes/origin/preview'], repo)
        run(['git', 'checkout', '-q', '-B', 'preview', 'origin/preview'], repo)
    else:
        run(['git', 'checkout', '-q', '-B', 'preview'], repo)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', help='cartella con i cloni dei giochi')
    ap.add_argument('--clone', action='store_true', help='clona i repo da GitHub in ./.games')
    ap.add_argument('--apply', action='store_true', help='commit + push su preview (senza: solo prova)')
    ap.add_argument('--only', help='solo questi repo, separati da virgola')
    a = ap.parse_args()
    token = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN') or ''

    if a.clone:
        base = Path('.games'); base.mkdir(exist_ok=True)
        names, page = [], 1
        while True:
            req = urllib.request.Request(f'https://api.github.com/orgs/{ORG}/repos?per_page=100&page={page}',
                                         headers={'Authorization': f'Bearer {token}'} if token else {})
            batch = json.loads(urllib.request.urlopen(req, timeout=30).read())
            names += [r['name'] for r in batch if not r.get('archived')]
            if len(batch) < 100: break
            page += 1
        for n in names:
            if n in SKIP or (base / n).exists(): continue
            auth = f'https://x-access-token:{token}@github.com/{ORG}/{n}.git' if token else f'https://github.com/{ORG}/{n}.git'
            subprocess.run(['git', 'clone', '-q', '--depth', '20', auth, str(base / n)], check=False)
        root = base
    elif a.dir:
        root = Path(a.dir)
    else:
        sys.exit('Usa --dir <cartella> oppure --clone')

    only = set(a.only.split(',')) if a.only else None
    counts = {}
    for name in sorted(os.listdir(root)):
        repo = root / name
        if name in SKIP or not (repo / '.git').exists() or (only and name not in only):
            continue
        try:
            if a.apply:
                prepare_preview(str(repo))
            res = process(str(repo), name, a.apply, token if a.apply else '')
        except Exception as e:
            res = f'ERRORE: {e}'
        counts[res.split(':')[0]] = counts.get(res.split(':')[0], 0) + 1
        print(f'{name:28} {res}')
    print('\nRiepilogo:', ', '.join(f'{k} {v}' for k, v in counts.items()))
    if not a.apply:
        print('Era una prova: nessun commit. Aggiungi --apply per applicare.')


if __name__ == '__main__':
    main()
