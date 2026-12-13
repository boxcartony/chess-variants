"""The loop's plumbing. The .ps1 files in this folder call it; you rarely need it directly.

Since season 3 (Dec 2026) Neon is scoped to art, rule text and new variant content, and main changes only through
pull requests: the owner uploads Neon's last zip to the Claude project, a thread checks it and opens the PR.

py tools/loop.py pack [--run M11] [--shots DIR]   build work/send/cv_pack_<RUN>.zip and work/send/PROMPT_<RUN>.txt
                                                    (a Claude thread usually does this and posts the zip)
py tools/loop.py gather [--downloads DIR]          find Neon's newest round zip in Downloads, copy it to work/outbox/
py tools/loop.py status                            what is on main, what is waiting
py tools/loop.py init --remote URL                 first run only: starter files, git main branch, push
install and rollback are retired: nothing on this PC pushes to main any more.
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


def pages_url(remote):
    m = re.search(r"github\.com[:/]([^/]+)/([^/]+?)(?:\.git)?/?$", remote.strip())
    if not m:
        return None
    owner, repo = m.group(1), m.group(2)
    if repo.lower() == f"{owner.lower()}.github.io":
        return f"https://{owner.lower()}.github.io/"
    return f"https://{owner.lower()}.github.io/{repo}/"


def live_url():
    return config().get("pages")


def zip_dir(src, dest):
    """Zip with forward slashes (Windows PowerShell's Compress-Archive can write backslashes)."""
    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
        for dp, dns, fs in os.walk(src):
            dns.sort()
            for f in sorted(fs):
                full = os.path.join(dp, f)
                z.write(full, os.path.relpath(full, src).replace("\\", "/"))


# ------------------------------------------------------------------ pack
KIT_FILES = ("neon_check.py", "build_index.py", "check.py", "check_play.py", "serve.py")


def next_run(runs_file):
    runs = [l for l in open(runs_file, encoding="utf-8").read().splitlines() if l.strip()] if os.path.exists(runs_file) else []
    return f"M{len(runs) + 1:02d}"


def cmd_pack(a):
    """The seed for a Neon marathon: the current site, the art list, screenshots, and Neon's kit (scope check, index builder)."""
    sys.path.insert(0, TOOLS)
    import neon_check  # noqa: E402
    runs_file = p("loop", "runs.txt")
    run = (a.run or next_run(runs_file)).upper()
    dirty = git("status", "--porcelain", "--", "site", "data", check=False)
    if dirty:
        say("WARNING: site/ or data/ has uncommitted changes; the pack holds them, but they are not on GitHub:\n" + dirty)
    commit = git("rev-parse", "HEAD", check=False)
    with open(runs_file, "a", encoding="utf-8") as f:
        f.write(f"{run} packed {datetime.datetime.now():%Y-%m-%d %H:%M} from {commit[:7]} (art and content scope)\n")
    send = os.path.join(WORK, "send", run)
    if os.path.exists(send):
        shutil.rmtree(send)
    os.makedirs(os.path.join(send, "loop"))
    os.makedirs(os.path.join(send, "kit"))
    shutil.copytree(SITE, os.path.join(send, "site"))
    os.makedirs(os.path.join(send, "data"))
    shutil.copy2(p("data", "variants.json"), os.path.join(send, "data", "variants.json"))  # the source; site/data is built from it
    for f in ("ART.md", "CHANGELOG.md"):
        if os.path.exists(p("loop", f)):
            shutil.copy2(p("loop", f), os.path.join(send, "loop", f))
    with open(os.path.join(send, "loop", "REPORT.md"), "w", encoding="utf-8") as f:
        f.write(f"Round {run}-r00: the pack (no round run yet)\n")
    shots = a.shots or os.path.join(WORK, "gate", "latest", "shots")
    if os.path.isdir(shots):
        dest = os.path.join(send, "shots")
        os.makedirs(dest)
        for f in sorted(os.listdir(shots)):
            if f.lower().endswith((".jpg", ".jpeg", ".png")):
                shutil.copy2(os.path.join(shots, f), os.path.join(dest, f))
        say(f"  {len(os.listdir(dest))} screenshots from {shots}")
    else:
        say("  (no screenshots: run the judge first, or pass --shots)")
    if os.path.exists(p("NOTES.md")):
        shutil.copy2(p("NOTES.md"), os.path.join(send, "NOTES.md"))
    for f in KIT_FILES:
        shutil.copy2(os.path.join(TOOLS, f), os.path.join(send, "kit", f))
    if os.path.exists(p("loop", "NEON_KIT.md")):
        shutil.copy2(p("loop", "NEON_KIT.md"), os.path.join(send, "kit", "README.md"))
    neon_check.make_base(SITE, os.path.join(send, "kit", "base.json"), run, commit)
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


# ------------------------------------------------------------------ gather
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


def cmd_gather(a):
    """Find Neon's newest round zip (highest marathon, then highest round) and put a copy in work/outbox/ for upload."""
    zips = candidates(a)
    if not zips:
        say("No cv_M??_r??.zip in Downloads (or work\\inbox). Save Neon's zips to Downloads first.")
        return 1
    newest = zips[0]
    outbox = os.path.join(WORK, "outbox")
    os.makedirs(outbox, exist_ok=True)
    dest = os.path.join(outbox, os.path.basename(newest))
    shutil.copy2(newest, dest)
    size = os.path.getsize(dest) / 1048576
    say(f"{len(zips)} round zip(s) found; the newest is {build_name(newest)} ({size:.1f} MB).")
    say(f"Copied to {dest}")
    say("Upload that one file to the Claude project (it holds everything Neon changed since the pack).")
    with open(os.path.join(outbox, "last.txt"), "w", encoding="utf-8") as f:
        f.write(dest + "\n")
    return 0


def cmd_retired(a):
    say("install and rollback are retired: main changes only through pull requests now.")
    say("Upload Neon's newest zip to the Claude project instead (.\\tools\\gather.ps1 finds it), and tap merge on the PR.")
    say("To undo a merged change, ask in the project: a thread opens a revert PR.")
    return 1


STARTER = ["site", "NOTES.md", os.path.join("loop", "BACKLOG.md"), os.path.join("loop", "CHANGELOG.md")]
OBSOLETE = ["netlify.toml", os.path.join("tools", "ship.ps1")]


def cmd_init(a):
    for rel in STARTER:
        src, dest = p("starter", rel), p(rel)
        if not os.path.exists(dest):
            (shutil.copytree if os.path.isdir(src) else shutil.copy2)(src, dest)
            say(f"  added {rel} from the starter")
        else:
            say(f"  kept your {rel}")
    for rel in OBSOLETE:
        if os.path.exists(p(rel)):
            os.remove(p(rel))
            say(f"  removed {rel} (Netlify leftover)")
    url = pages_url(a.remote)
    if not url:
        raise SystemExit(f"That does not look like a GitHub repo URL: {a.remote}")
    with open(p("loop", "config.json"), "w", encoding="utf-8") as f:
        json.dump({"remote": a.remote, "pages": url}, f, indent=2)
    if not os.path.isdir(p(".git")):
        git("init", "-b", "main")
    else:
        branch = git("rev-parse", "--abbrev-ref", "HEAD", check=False)
        if git("status", "--porcelain"):
            git("add", "-A")
            git("commit", "-m", "Kit update: switch to GitHub Pages", check=False)
        locals_ = git("branch", "--format=%(refname:short)", check=False).split()
        if "main" not in locals_:
            git("branch", "main")
        if branch != "main":
            git("checkout", "main")
        if "preview" in locals_:
            r = subprocess.run(["git", "merge", "--no-edit", "preview"], cwd=ROOT, capture_output=True, text=True)
            if r.returncode != 0:
                raise SystemExit("Could not merge the old preview branch into main:\n" + r.stdout + r.stderr)
            say("  merged the old preview branch into main")
    git("add", "-A")
    git("commit", "-m", "Chess variants loop kit (GitHub Pages)", check=False)
    remotes = git("remote", check=False).split()
    git("remote", "set-url" if "origin" in remotes else "add", "origin", a.remote)
    if git("ls-remote", "--heads", "origin", "main", check=False):
        say(f"GitHub already has a main branch: nothing pushed (main changes only through pull requests). Site: {url}")
        return 0
    r = subprocess.run(["git", "push", "-u", "origin", "main"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit("Push to GitHub failed:\n" + r.stdout + r.stderr)
    say(f"Pushed main. Your site will be at {url} once Pages is switched on (Settings > Pages > Source: GitHub Actions).")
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
    if live_url():
        say(f"Live: {live_url()}")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("init")
    n.add_argument("--remote", required=True)
    pk = sub.add_parser("pack")
    pk.add_argument("--run", default="")
    pk.add_argument("--shots", default="")
    g = sub.add_parser("gather")
    g.add_argument("--downloads")
    g.add_argument("--zip")
    for name in ("install", "rollback"):
        r = sub.add_parser(name)
        r.add_argument("--zip")
        r.add_argument("--downloads")
    s = sub.add_parser("status")
    s.add_argument("--downloads")
    a = ap.parse_args()
    return {"pack": cmd_pack, "gather": cmd_gather, "install": cmd_retired, "rollback": cmd_retired, "init": cmd_init,
            "status": cmd_status}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main() or 0)
