"""The loop's plumbing. The .ps1 files in this folder call it; you rarely need it directly.

py tools/loop.py pack                       build work/send/cv_pack_<RUN>.zip and work/send/PROMPT_<RUN>.txt
py tools/loop.py install [--zip PATH] [--downloads DIR]
                                            check Neon's zips newest first, install the first that passes,
                                            commit it to the preview branch and push (free Netlify branch deploy)
py tools/loop.py rollback                   undo the last install (git revert) and push
py tools/loop.py ship                       publish preview to main = the live site (one Netlify production deploy)
py tools/loop.py status                     what is installed, what is waiting
"""
import argparse
import datetime
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
WORK = os.path.join(ROOT, "work")
LOOP = os.path.join(ROOT, "loop")
SITE = os.path.join(ROOT, "site")
NAME = re.compile(r"cv_(M\d+)_r(\d+)", re.I)
NOTES_TEMPLATE = ("# Notes for Neon\n\nWrite what you noticed on your phone, one line each. These go into the next marathon "
                  "and beat Neon's own ranking. After a build installs, this file is archived and emptied.\n\n- \n")


def p(*parts):
    return os.path.join(ROOT, *parts)


def say(msg=""):
    print(msg, flush=True)


def git(*args, check=True):
    r = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise SystemExit(f"git {' '.join(args)} failed:\n{r.stdout}{r.stderr}")
    return r.stdout.strip()


def config():
    try:
        with open(p("loop", "config.json"), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def urls():
    site = config().get("site")
    if not site:
        return None, None
    return f"https://preview--{site}.netlify.app", f"https://{site}.netlify.app"


def stamp():
    return datetime.datetime.now().strftime("%Y%m%d-%H%M%S")


def zip_dir(src, dest):
    """Zip with forward slashes (Windows PowerShell's Compress-Archive can write backslashes)."""
    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
        for dp, dns, fs in os.walk(src):
            dns.sort()
            for f in sorted(fs):
                full = os.path.join(dp, f)
                z.write(full, os.path.relpath(full, src).replace("\\", "/"))


def copytree_clean(src, dest):
    if os.path.exists(dest):
        shutil.rmtree(dest)
    shutil.copytree(src, dest)


# ------------------------------------------------------------------ pack
def cmd_pack(a):
    runs_file = p("loop", "runs.txt")
    runs = [l for l in open(runs_file, encoding="utf-8").read().splitlines() if l.strip()] if os.path.exists(runs_file) else []
    run = f"M{len(runs) + 1:02d}"
    with open(runs_file, "a", encoding="utf-8") as f:
        f.write(f"{run} packed {datetime.datetime.now():%Y-%m-%d %H:%M}\n")
    send = os.path.join(WORK, "send", run)
    if os.path.exists(send):
        shutil.rmtree(send)
    os.makedirs(os.path.join(send, "loop"))
    shutil.copytree(SITE, os.path.join(send, "site"))
    for f in ("BACKLOG.md", "CHANGELOG.md"):
        if os.path.exists(p("loop", f)):
            shutil.copy2(p("loop", f), os.path.join(send, "loop", f))
    latest = os.path.join(WORK, "gate", "latest")
    if os.path.exists(os.path.join(latest, "SCORECARD.md")):
        shutil.copy2(os.path.join(latest, "SCORECARD.md"), os.path.join(send, "loop", "SCORECARD.md"))
        if os.path.isdir(os.path.join(latest, "shots")):
            shutil.copytree(os.path.join(latest, "shots"), os.path.join(send, "shots"))
    shutil.copy2(p("NOTES.md"), os.path.join(send, "NOTES.md"))
    with open(os.path.join(send, "RUN.txt"), "w", encoding="utf-8") as f:
        f.write(run + "\n")
    out_zip = os.path.join(WORK, "send", f"cv_pack_{run}.zip")
    zip_dir(send, out_zip)
    prompt = open(p("loop", "PROMPT.md"), encoding="utf-8").read().replace("{{RUN}}", run)
    prompt_file = os.path.join(WORK, "send", f"PROMPT_{run}.txt")
    with open(prompt_file, "w", encoding="utf-8") as f:
        f.write(prompt)
    with open(os.path.join(WORK, "send", "last.txt"), "w", encoding="utf-8") as f:
        f.write(f"{run}\n{out_zip}\n{prompt_file}\n")
    size = os.path.getsize(out_zip) / 1048576
    say(f"Marathon {run}: {out_zip} ({size:.1f} MB)")
    say(f"Prompt: {prompt_file} ({len(prompt):,} characters)")


# ------------------------------------------------------------------ install
def candidates(a):
    if a.zip:
        return [os.path.abspath(a.zip)]
    dl = a.downloads or os.environ.get("CV_DOWNLOADS") or os.path.join(os.path.expanduser("~"), "Downloads")
    found = set(glob.glob(os.path.join(dl, "cv_*.zip"))) | set(glob.glob(os.path.join(WORK, "inbox", "cv_*.zip")))
    found = [f for f in found if NAME.search(os.path.basename(f)) and "cv_pack" not in os.path.basename(f).lower()]

    def key(f):
        m = NAME.search(os.path.basename(f))
        return (int(m.group(1)[1:]), int(m.group(2)), os.path.getmtime(f))

    return sorted(found, key=key, reverse=True)


def build_name(zip_path):
    m = NAME.search(os.path.basename(zip_path))
    return f"cv_{m.group(1).upper()}_r{int(m.group(2)):02d}" if m else os.path.splitext(os.path.basename(zip_path))[0]


def safe_extract(zip_path, dest):
    if os.path.exists(dest):
        shutil.rmtree(dest)
    os.makedirs(dest)
    with zipfile.ZipFile(zip_path) as z:
        for info in z.infolist():
            name = info.filename.replace("\\", "/")
            if name.startswith("/") or ".." in name.split("/"):
                raise ValueError(f"unsafe path in zip: {name}")
            target = os.path.join(dest, *name.split("/"))
            if name.endswith("/"):
                os.makedirs(target, exist_ok=True)
                continue
            os.makedirs(os.path.dirname(target), exist_ok=True)
            with z.open(info) as src, open(target, "wb") as out:
                shutil.copyfileobj(src, out)


def find_root(path):
    if os.path.isfile(os.path.join(path, "site", "index.html")):
        return path
    entries = [e for e in os.listdir(path) if not e.startswith("__MACOSX")]
    if len(entries) == 1 and os.path.isdir(os.path.join(path, entries[0])):
        return find_root(os.path.join(path, entries[0]))
    return path


def run_check(build_dir, out_dir, name):
    r = subprocess.run([sys.executable, os.path.join(TOOLS, "check.py"), build_dir, "--out", out_dir, "--name", name])
    try:
        with open(os.path.join(out_dir, "scorecard.json"), encoding="utf-8") as f:
            return r.returncode, json.load(f)
    except Exception:
        return 2, {"passed": False, "soft_pct": 0}


def set_latest(gate_dir):
    latest = os.path.join(WORK, "gate", "latest")
    copytree_clean(gate_dir, latest)
    shutil.copy2(os.path.join(gate_dir, "SCORECARD.md"), p("loop", "SCORECARD.md"))


def ensure_preview_branch():
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    if branch != "preview":
        if git("status", "--porcelain"):
            raise SystemExit("You have uncommitted changes on branch '%s'. Commit or stash them first." % branch)
        git("checkout", "preview")


def cmd_install(a):
    os.makedirs(os.path.join(WORK, "inbox", "done"), exist_ok=True)
    zips = candidates(a)
    if not zips:
        say("No cv_M??_r??.zip waiting in Downloads (or work\\inbox). Save Neon's zips to Downloads first.")
        return 1
    ensure_preview_branch()
    say(f"{len(zips)} build(s) waiting, newest first: " + ", ".join(os.path.basename(z) for z in zips))
    installed, first_fail = None, None
    for z in zips:
        name = build_name(z)
        tmp = os.path.join(WORK, "gate", "tmp", name)
        gate_dir = os.path.join(WORK, "gate", f"{stamp()}_{name}")
        say(f"\n== {name}: checking (about 20-60 seconds) ==")
        try:
            safe_extract(z, tmp)
        except Exception as ex:
            say(f"   cannot unzip: {ex}")
            continue
        code, sc = run_check(tmp, gate_dir, name)
        with open(p("loop", "rounds.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps({"build": name, "passed": sc.get("passed"), "soft": sc.get("soft_pct"),
                                "checked": datetime.datetime.now().isoformat(timespec="minutes")}) + "\n")
        if code == 0:
            installed = (z, name, tmp, gate_dir, sc)
            break
        if first_fail is None:
            first_fail = (name, gate_dir)
    for z in zips:  # everything looked at (or older than the installed one) is filed away
        try:
            dest = os.path.join(WORK, "inbox", "done", os.path.basename(z))
            if os.path.abspath(z) != os.path.abspath(dest):
                shutil.move(z, dest)
        except Exception:
            pass
    if not installed:
        if first_fail:
            set_latest(first_fail[1])
            say(f"\nNothing installed: no build passed every hard gate. The scorecard of {first_fail[0]} is now loop\\SCORECARD.md")
            say("and goes into the next pack, so Neon fixes it first. Run pack.ps1 to start the next marathon.")
        return 1
    z, name, tmp, gate_dir, sc = installed
    root = find_root(tmp)
    backup = os.path.join(WORK, "versions", f"{stamp()}_before_{name}")
    shutil.copytree(SITE, os.path.join(backup, "site"))
    copytree_clean(os.path.join(root, "site"), SITE)
    for f in ("BACKLOG.md", "CHANGELOG.md", "REPORT.md"):
        src = os.path.join(root, "loop", f)
        if os.path.exists(src):
            shutil.copy2(src, p("loop", f))
    set_latest(gate_dir)
    notes = [l for l in open(p("NOTES.md"), encoding="utf-8").read().splitlines() if l.strip() not in ("", "-") and not l.startswith("#")
             and not l.startswith("Write what you noticed")]
    if notes:
        with open(p("loop", "NOTES_DONE.md"), "a", encoding="utf-8") as f:
            f.write(f"\n## Notes handed in before {name}\n\n" + "\n".join(notes) + "\n")
        with open(p("NOTES.md"), "w", encoding="utf-8") as f:
            f.write(NOTES_TEMPLATE)
    git("add", "-A")
    git("commit", "-m", f"Install {name} (soft {sc.get('soft_pct')}%)", check=False)
    push = subprocess.run(["git", "push", "origin", "preview"], cwd=ROOT, capture_output=True, text=True)
    prev, live = urls()
    say(f"\nINSTALLED {name}: every hard gate passed, soft score {sc.get('soft_pct')}%.")
    say(f"Old site kept in {backup}")
    say(f"Scorecard: {os.path.join(gate_dir, 'SCORECARD.md')}  (screenshots in its shots folder)")
    if push.returncode == 0:
        say(f"Pushed to the preview branch. Netlify builds it in about a minute (free branch deploy){': ' + prev if prev else ''}.")
        say("Look at it on your phone, write NOTES.md, then ship.ps1 when you want it live.")
    else:
        say("Push to GitHub failed (installed locally only):\n" + push.stderr)
    return 0


def cmd_rollback(a):
    ensure_preview_branch()
    msg = git("log", "-1", "--pretty=%s")
    if not msg.startswith("Install "):
        raise SystemExit(f"The last commit is not an install ({msg!r}); nothing rolled back.")
    git("revert", "--no-edit", "HEAD")
    git("push", "origin", "preview", check=False)
    say(f"Rolled back: {msg}. The preview branch has the site from before it.")
    return 0


def cmd_ship(a):
    if git("status", "--porcelain"):
        raise SystemExit("Uncommitted changes. Run install.ps1 (or commit) first.")
    git("checkout", "main")
    try:
        r = subprocess.run(["git", "merge", "--ff-only", "preview"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            git("merge", "--no-edit", "preview")
        git("push", "origin", "main")
    finally:
        git("checkout", "preview")
    prev, live = urls()
    say(f"Shipped preview to main. Netlify publishes the live site in about a minute{': ' + live if live else ''}.")
    say("Each ship is one production deploy (15 of the free plan's 300 monthly credits).")
    return 0


def cmd_status(a):
    say(f"Branch: {git('rev-parse', '--abbrev-ref', 'HEAD', check=False)}")
    say("Last commits:\n  " + git("log", "-5", "--pretty=%h %s", check=False).replace("\n", "\n  "))
    if os.path.exists(p("loop", "rounds.jsonl")):
        lines = open(p("loop", "rounds.jsonl"), encoding="utf-8").read().splitlines()[-8:]
        say("Last checks:")
        for l in lines:
            try:
                d = json.loads(l)
                say(f"  {d['build']}: {'PASS' if d['passed'] else 'FAIL'} soft {d['soft']}%  ({d['checked']})")
            except Exception:
                pass
    zs = candidates(argparse.Namespace(zip=None, downloads=a.downloads))
    say("Waiting in Downloads: " + (", ".join(os.path.basename(z) for z in zs) if zs else "none"))
    prev, live = urls()
    if prev:
        say(f"Preview: {prev}\nLive:    {live}")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("pack")
    i = sub.add_parser("install")
    i.add_argument("--zip")
    i.add_argument("--downloads")
    sub.add_parser("rollback")
    sub.add_parser("ship")
    s = sub.add_parser("status")
    s.add_argument("--downloads")
    a = ap.parse_args()
    return {"pack": cmd_pack, "install": cmd_install, "rollback": cmd_rollback, "ship": cmd_ship, "status": cmd_status}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main() or 0)
