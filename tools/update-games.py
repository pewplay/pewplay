#!/usr/bin/env python3
"""
Aggiorna il workflow PewPlay in TUTTI i repo dei giochi.

Copia tools/game-workflow.yml in .github/workflows/pewplay.yml di ogni repo
dell'organizzazione che ha già quel file, sul branch principale (main).
I repo già aggiornati vengono saltati.

Il commit contiene [skip ci]: i 60+ commit NON fanno partire 60+ build del sito.
Il sito si aggiorna una volta sola alla build notturna (o lanciala a mano:
Actions -> Deploy -> Run workflow).

Requisiti: Python 3.8+ (nessun pacchetto da installare) e un token GitHub
fine-grained (organizzazione pewplay, tutti i repo, permessi Contents e
Workflows in scrittura). Il token viene preso da:
  - variabile d'ambiente GH_TOKEN o GITHUB_TOKEN, oppure
  - GitHub CLI (gh), se installata e con login fatto, oppure
  - lo chiede lo script (si incolla, non si vede mentre scrivi).

Uso (dalla cartella del repo pewplay):
  python tools/update-games.py                      # prova: mostra cosa cambierebbe
  python tools/update-games.py --apply              # aggiorna davvero
  python tools/update-games.py --apply --branch preview   # un altro branch
"""
import argparse
import base64
import getpass
import hashlib
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

FILE = ".github/workflows/pewplay.yml"
SKIP = {"pewplay", ".github"}
API = "https://api.github.com"
APPLY_HINT = "python tools/update-games.py --apply"  # cambiato da aggiorna-tutto.py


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
            os.environ["GH_TOKEN"] = token  # valido solo finché lo script è in esecuzione
            return token
    sys.exit("Nessun token GitHub: impostalo in GH_TOKEN oppure incollalo quando lo script lo chiede.")


class GitHub:
    def __init__(self, token):
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "pewplay-update-games",
        }

    def request(self, method, path, body=None):
        """Ritorna (status, json, headers). 404 non è un errore: ritorna status 404."""
        url = path if path.startswith("http") else API + path
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(url, data=data, method=method, headers=self.headers)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, json.loads(r.read() or b"null"), r.headers
        except urllib.error.HTTPError as e:
            try:
                payload = json.loads(e.read() or b"null")
            except ValueError:
                payload = None
            return e.code, payload, e.headers

    def org_repos(self, org):
        url = f"{API}/orgs/{org}/repos?per_page=100"
        while url:
            status, data, headers = self.request("GET", url)
            if status != 200:
                msg = (data or {}).get("message", "") if isinstance(data, dict) else ""
                sys.exit(f"Non riesco a leggere i repo di {org} (HTTP {status}) {msg}")
            yield from data
            url = None
            for part in (headers.get("Link") or "").split(","):
                if 'rel="next"' in part:
                    url = part[part.find("<") + 1:part.find(">")]


def blob_sha(data: bytes) -> str:
    """Lo stesso hash che GitHub usa per i file (git blob sha1)."""
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def main():
    p = argparse.ArgumentParser(description="Aggiorna il workflow PewPlay in tutti i repo dei giochi.")
    p.add_argument("--apply", action="store_true", help="modifica davvero i repo (senza: solo prova)")
    p.add_argument("--branch", default="", help="branch da aggiornare (default: il principale di ogni repo)")
    p.add_argument("--org", default="pewplay", help="organizzazione GitHub (default: pewplay)")
    args = p.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")  # console di Windows: niente crash sui caratteri speciali

    src = Path(__file__).resolve().parent / "game-workflow.yml"
    if not src.is_file():
        sys.exit(f"Non trovo {src}: esegui lo script dal repo pewplay.")
    # Versione nuova con fine riga LF, come la salva GitHub
    new = src.read_bytes().replace(b"\r\n", b"\n")
    new_sha = blob_sha(new)
    new_b64 = base64.b64encode(new).decode()

    gh = GitHub(get_token())
    print("MODALITÀ: aggiornamento reale" if args.apply else "MODALITÀ: prova (niente viene modificato; aggiungi --apply)")
    print(f"Organizzazione: {args.org} · file: {FILE} · branch: {args.branch or 'principale di ogni repo'}\n")

    todo = same = missing = failed = 0
    for repo in sorted(gh.org_repos(args.org), key=lambda r: r["name"].lower()):
        name = repo["name"]
        if name in SKIP or repo.get("archived") or repo.get("disabled"):
            continue
        branch = args.branch or repo["default_branch"]
        label = f"  {name:<32}"

        status, cur, _ = gh.request("GET", f"/repos/{args.org}/{name}/contents/{FILE}?ref={branch}")
        if status != 200 or not isinstance(cur, dict) or "sha" not in cur:
            print(f"{label} salto (nessun {FILE} su {branch})")
            missing += 1
            continue
        if cur["sha"] == new_sha:
            print(f"{label} già aggiornato")
            same += 1
            continue
        if not args.apply:
            print(f"{label} DA AGGIORNARE ({branch})")
            todo += 1
            continue

        status, res, _ = gh.request("PUT", f"/repos/{args.org}/{name}/contents/{FILE}", {
            "message": "Aggiorna il workflow PewPlay [skip ci]",
            "content": new_b64,
            "sha": cur["sha"],
            "branch": branch,
        })
        if status in (200, 201):
            print(f"{label} aggiornato ({branch})")
            todo += 1
        else:
            msg = res.get("message", "") if isinstance(res, dict) else ""
            hint = " (il token deve avere i permessi Contents e Workflows in scrittura su questo repo)" if status in (403, 404) else ""
            print(f"{label} ERRORE HTTP {status}: {msg}{hint}")
            failed += 1

    print()
    if args.apply:
        print(f"Aggiornati: {todo} · già a posto: {same} · senza workflow: {missing} · errori: {failed}")
        if todo:
            print(f"Il sito si aggiorna alla build notturna, oppure subito da GitHub: {args.org}/pewplay → Actions → Deploy → Run workflow")
    else:
        print(f"Da aggiornare: {todo} · già a posto: {same} · senza workflow: {missing}")
        if todo:
            print(f"Per applicare: {APPLY_HINT}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
