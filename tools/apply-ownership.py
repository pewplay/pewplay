#!/usr/bin/env python3
"""
Licenze PewPlay, CREDITS, README con link al gioco e campo "Website" in tutti i repo dei giochi.

Cosa fa, per ogni gioco ORIGINALE PewPlay (elenco ORIGINALS qui sotto):
  - sul branch `preview` (creato da main se manca) scrive in UN commit [skip ci]:
      LICENSE         MIT, Copyright PewPlay      (copiato da pewplay-game-template@preview)
      LICENSE-ASSETS  CC BY 4.0                   (copiato da pewplay-game-template@preview)
      CREDITS.md      come citare il gioco + link
      README.md       titolo, link "Play on PewPlay", descrizione, comandi, licenza
  - imposta il campo "Website" del repo a https://www.pewplay.com/<repo>/  (per TUTTI i giochi)

I giochi da riscrivere (derivati da progetti di altri o senza fonte) NON sono nell'elenco:
ricevono licenze e README quando vengono riscritti.

Requisiti: Python 3.8+ (nessun pacchetto) e un token GitHub fine-grained:
  Resource owner = pewplay, All repositories,
  Permissions: Contents (Read and write), Administration (Read and write, solo per "Website").
Il token viene preso da GH_TOKEN / GITHUB_TOKEN, da `gh auth token`, oppure lo chiede lo script.

Uso (dalla cartella del repo pewplay):
  python tools/apply-ownership.py                 # prova: mostra cosa farebbe
  python tools/apply-ownership.py --apply         # applica
  python tools/apply-ownership.py --apply --only snake,hex
  python tools/apply-ownership.py --apply --skip-website
Dopo: Actions → Deploy → Run workflow → preview, per vedere tutto nell'anteprima.
"""
import argparse
import base64
import getpass
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"
ORG = "pewplay"
SITE = "https://www.pewplay.com"
TEMPLATE = "pewplay-game-template"
SKIP = {"pewplay", ".github", TEMPLATE}
# Saranno rinominati (nuovo indirizzo + redirect): niente "Website" adesso.
NO_WEBSITE = {"Pac-Man", "solitario-google"}

# Giochi originali PewPlay (verificati: nessun codice, immagine, suono o font di terzi).
ORIGINALS = """
air-hockey alien-wave area-claim arena-survivor backgammon ball-sort beach-volley blackjack
blast-maze block-drop block-fit bowling box-pusher brick-breaker briscola bubble-melon
bubble-shooter cave-flyer checkers city-shield clay-shooting code-breaker color-echo crazy-eights
curling darts dominoes dots-and-boxes five-in-a-row four-in-a-row fraction-pizza free-throw
freecell fruit-slash gem-swap gin-rummy go golf-solitaire hangman hearts hex jigsaw light-bikes
lights-out ludo magic-cube mahjong-connect mahjong-solitaire mancala math-sprint memory-match mill
mini-golf moon-lander number-path paper-plane parking-jam peg-solitaire penalty-shootout
picture-cross pinball pool pyramid-solitaire retro-racer reversi road-hopper roll-block rubamazzo
scopa sea-battle sette-e-mezzo ski-slalom sky-jumper snake snakes-and-ladders space-rocks
spider-solitaire star-checkers star-dodger tangram tank-duel tap-tiles tell-the-time tennis
times-tables tower-defense tressette tripeaks umbrella-cat video-poker whack-a-mole word-guess
word-search yacht-dice yukon
""".split()


def get_token():
    for var in ("GH_TOKEN", "GITHUB_TOKEN"):
        if os.environ.get(var):
            return os.environ[var].strip()
    if shutil.which("gh"):
        out = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True)
        if out.returncode == 0 and out.stdout.strip():
            return out.stdout.strip()
    if sys.stdin.isatty():
        token = getpass.getpass("Incolla il token GitHub (non si vede mentre scrivi) e premi Invio: ").strip()
        if token:
            return token
    sys.exit("Nessun token GitHub: impostalo in GH_TOKEN oppure incollalo quando lo script lo chiede.")


class GitHub:
    def __init__(self, token):
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "pewplay-apply-ownership",
        }

    def req(self, method, path, body=None):
        url = path if path.startswith("http") else API + path
        data = json.dumps(body).encode() if body is not None else None
        r = urllib.request.Request(url, data=data, method=method, headers=self.headers)
        try:
            with urllib.request.urlopen(r, timeout=30) as resp:
                return resp.status, json.loads(resp.read() or b"null"), resp.headers
        except urllib.error.HTTPError as e:
            try:
                payload = json.loads(e.read() or b"null")
            except ValueError:
                payload = None
            return e.code, payload, e.headers

    def file(self, repo, path, ref):
        st, d, _ = self.req("GET", f"/repos/{ORG}/{repo}/contents/{path}?ref={ref}")
        if st != 200 or not isinstance(d, dict) or "content" not in d:
            return None
        return base64.b64decode(d["content"]).decode("utf-8")

    def org_repos(self):
        url = f"{API}/orgs/{ORG}/repos?per_page=100"
        while url:
            st, data, headers = self.req("GET", url)
            if st != 200:
                sys.exit(f"Non riesco a leggere i repo di {ORG} (HTTP {st})")
            yield from data
            url = None
            for part in (headers.get("Link") or "").split(","):
                if 'rel="next"' in part:
                    url = part[part.find("<") + 1:part.find(">")]


def build_files(name, game, license_txt, assets_txt):
    slug = name.lower()
    title = game.get("title") or name
    desc = (game.get("description") or "").strip()
    how = (game.get("howToPlay") or "").strip()
    controls = game.get("controls") or []
    url = f"{SITE}/{slug}/"
    credits = f"""# Credits and licenses

**{title}** is an original game by [PewPlay]({SITE}) · play it free at **{url}**

| What | License |
|---|---|
| Source code (HTML, CSS, JS) | [MIT](LICENSE) |
| Artwork, sounds and texts | [CC BY 4.0](LICENSE-ASSETS) |

Everything in this repository was made by PewPlay: no third-party code, images, sounds or fonts.

## Using this game

You are welcome to use, modify and share this game, also commercially. The only condition is **credit**: keep the license files and mention where it comes from, for example:

> Based on "{title}" by PewPlay — {url} · source: https://github.com/{ORG}/{name} (MIT / CC BY 4.0)
"""
    lines = [f"# {title}", "", f"▶ **[Play {title} on PewPlay]({url})** — free, in your browser, no download.", ""]
    if desc:
        lines += [desc, ""]
    if how:
        lines += ["## How to play", "", how, ""]
    if controls:
        lines += ["| Input | Action |", "|---|---|"] + [f"| {c['input']} | {c['action']} |" for c in controls] + [""]
    lines += ["## Run it locally", "",
              "No build step: open `index.html` in a browser, or serve the folder with any static server.", "",
              "## License", "",
              f"Made by [PewPlay]({SITE}). Code under [MIT](LICENSE), artwork, sounds and texts under [CC BY 4.0](LICENSE-ASSETS).",
              "You can reuse it, also commercially, as long as you credit PewPlay: see [CREDITS.md](CREDITS.md).", ""]
    return {"LICENSE": license_txt, "LICENSE-ASSETS": assets_txt, "CREDITS.md": credits, "README.md": "\n".join(lines)}


def ensure_preview(gh, name):
    st, ref, _ = gh.req("GET", f"/repos/{ORG}/{name}/git/ref/heads/preview")
    if st == 200:
        return ref["object"]["sha"], False
    st, repo, _ = gh.req("GET", f"/repos/{ORG}/{name}")
    base = repo["default_branch"]
    st, ref, _ = gh.req("GET", f"/repos/{ORG}/{name}/git/ref/heads/{base}")
    sha = ref["object"]["sha"]
    st, _, _ = gh.req("POST", f"/repos/{ORG}/{name}/git/refs", {"ref": "refs/heads/preview", "sha": sha})
    if st not in (200, 201):
        raise RuntimeError(f"non riesco a creare il branch preview (HTTP {st})")
    return sha, True


def commit_files(gh, name, head_sha, files):
    st, commit, _ = gh.req("GET", f"/repos/{ORG}/{name}/git/commits/{head_sha}")
    base_tree = commit["tree"]["sha"]
    tree = []
    for path, text in files.items():
        st, blob, _ = gh.req("POST", f"/repos/{ORG}/{name}/git/blobs", {"content": text, "encoding": "utf-8"})
        if st != 201:
            raise RuntimeError(f"blob {path}: HTTP {st}")
        tree.append({"path": path, "mode": "100644", "type": "blob", "sha": blob["sha"]})
    st, t, _ = gh.req("POST", f"/repos/{ORG}/{name}/git/trees", {"base_tree": base_tree, "tree": tree})
    if t["sha"] == base_tree:
        return None  # niente da cambiare
    author = {"name": "PewPlay", "email": "contact@pewplay.com"}
    st, c, _ = gh.req("POST", f"/repos/{ORG}/{name}/git/commits", {
        "message": "Licenze PewPlay (MIT + CC BY 4.0), CREDITS e README con link al gioco [skip ci]",
        "tree": t["sha"], "parents": [head_sha], "author": author, "committer": author,
    })
    if st != 201:
        raise RuntimeError(f"commit: HTTP {st}")
    st, _, _ = gh.req("PATCH", f"/repos/{ORG}/{name}/git/refs/heads/preview", {"sha": c["sha"]})
    if st != 200:
        raise RuntimeError(f"aggiornamento preview: HTTP {st}")
    return c["sha"][:7]


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    p.add_argument("--apply", action="store_true", help="modifica davvero (senza: solo prova)")
    p.add_argument("--only", default="", help="solo questi repo, separati da virgola")
    p.add_argument("--skip-website", action="store_true", help="non toccare il campo Website")
    args = p.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")

    gh = GitHub(get_token())
    only = {x.strip() for x in args.only.split(",") if x.strip()}
    print("MODALITÀ: applico" if args.apply else "MODALITÀ: prova (aggiungi --apply per applicare)")

    license_txt = gh.file(TEMPLATE, "LICENSE", "preview")
    assets_txt = gh.file(TEMPLATE, "LICENSE-ASSETS", "preview")
    if not license_txt or not assets_txt or "PewPlay" not in license_txt:
        sys.exit("Non trovo LICENSE / LICENSE-ASSETS aggiornati su pewplay-game-template@preview.")

    ok = same = fail = web = 0
    for repo in sorted(gh.org_repos(), key=lambda r: r["name"].lower()):
        name = repo["name"]
        if name in SKIP or repo.get("archived") or (only and name not in only):
            continue
        label = f"  {name:<28}"
        notes = []
        try:
            if name in ORIGINALS:
                if args.apply:
                    head, created = ensure_preview(gh, name)
                    raw = gh.file(name, "game.json", "preview")
                    game = json.loads(raw) if raw else {}
                    res = commit_files(gh, name, head, build_files(name, game, license_txt, assets_txt))
                    notes.append(("file aggiornati " + res) if res else "file già a posto")
                    if res: ok += 1
                    else: same += 1
                else:
                    notes.append("file da scrivere su preview")
            want = f"{SITE}/{name.lower()}/"
            if not args.skip_website and name not in NO_WEBSITE and (repo.get("homepage") or "") != want:
                if args.apply:
                    st, _, _ = gh.req("PATCH", f"/repos/{ORG}/{name}", {"homepage": want})
                    notes.append("Website impostato" if st == 200 else f"Website: HTTP {st} (serve Administration in scrittura)")
                    if st == 200: web += 1
                else:
                    notes.append(f"Website → {want}")
            if notes:
                print(label + " · ".join(notes))
        except Exception as e:  # un repo con problemi non ferma gli altri
            print(f"{label}ERRORE: {e}")
            fail += 1

    print(f"\nFile aggiornati: {ok} · già a posto: {same} · Website impostati: {web} · errori: {fail}")
    if args.apply and ok:
        print("Anteprima: repo pewplay → Actions → Deploy → Run workflow → preview")
    sys.exit(1 if fail else 0)


if __name__ == "__main__":
    main()
