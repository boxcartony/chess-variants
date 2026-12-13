"""Generate the site's variant data from data/variants.json, the single source of truth (it is not published).

python3 tools/build_index.py [SITE_DIR]          write the files (default SITE_DIR: the site/ folder next to tools/)
python3 tools/build_index.py [SITE_DIR] --check  only report generated files that are missing, stale or left over

Run it after every change to data/variants.json. It writes, under SITE_DIR/data/:
  index.json    the slim list the home, browse, tree and match screens load
  v/<id>.json   one variant's full record, loaded by #/v/<id> and #/play/<id>
  pieces.json   every variant's rules.pieces, for the fairy piece atlas (#/pieces)
The source is SITE_DIR/../data/variants.json; an older layout with SITE_DIR/data/variants.json is still read.
"""
import json
import os
import sys

TOP = ["id", "name", "aka", "tagline", "family", "year", "best_for", "reasons_to_play", "difficulty", "minutes"]
EQUIPMENT = ["players", "boards", "alt_boards", "standard_sets", "pieces", "fairy", "tokens", "dice", "clock", "other"]
SETUP = ["randomized", "placement"]
TAIL = ["status", "lineage", "traits", "art", "play"]


def source_path(site):
    """data/variants.json next to the site folder (a legacy site/data/variants.json if that is all there is)."""
    src = os.path.join(os.path.dirname(os.path.abspath(site)), "data", "variants.json")
    legacy = os.path.join(site, "data", "variants.json")
    return legacy if not os.path.isfile(src) and os.path.isfile(legacy) else src


def slim(v):
    out = {k: v.get(k) for k in TOP}
    eq = v.get("equipment") or {}
    out["equipment"] = {k: eq.get(k) for k in EQUIPMENT}
    st = v.get("setup") or {}
    out["setup"] = {k: st.get(k) for k in SETUP}
    for k in TAIL:
        if k in v:
            out[k] = v[k]
    out["sources_count"] = len(v.get("sources") or [])
    demo = v.get("demo")
    out["has_demo"] = bool(isinstance(demo, dict) and demo.get("steps"))
    return out


def dump(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def generate(data):
    """Every generated file as {path under site/data/: bytes}."""
    vs = [v for v in data.get("variants", []) if isinstance(v, dict) and v.get("id")]
    files = {"index.json": dump({"version": data.get("version"), "updated_round": data.get("updated_round"),
                                 "variants": [slim(v) for v in vs]})}
    pieces = {}
    for v in vs:
        files[f"v/{v['id']}.json"] = dump(v)
        rp = (v.get("rules") or {}).get("pieces")
        if rp:
            pieces[v["id"]] = rp
    files["pieces.json"] = dump(pieces)
    return files


def load(site):
    with open(source_path(site), encoding="utf-8") as f:
        return json.load(f)


def leftovers(site, files):
    vdir = os.path.join(site, "data", "v")
    if not os.path.isdir(vdir):
        return []
    return sorted(f"v/{f}" for f in os.listdir(vdir) if f"v/{f}" not in files)


def build(site):
    files = generate(load(site))
    os.makedirs(os.path.join(site, "data", "v"), exist_ok=True)
    for rel in leftovers(site, files):
        os.remove(os.path.join(site, "data", *rel.split("/")))
    for rel, body in files.items():
        path = os.path.join(site, "data", *rel.split("/"))
        try:
            with open(path, "rb") as f:
                if f.read() == body:
                    continue
        except FileNotFoundError:
            pass
        with open(path, "wb") as f:
            f.write(body)
    return sum(1 for rel in files if rel.startswith("v/"))


def stale(site, data=None):
    """Generated files under site/data that do not match the source: [] when all is in step."""
    files = generate(data if data is not None else load(site))
    out = []
    for rel, body in files.items():
        path = os.path.join(site, "data", *rel.split("/"))
        if not os.path.isfile(path):
            out.append(f"site/data/{rel} missing")
            continue
        with open(path, "rb") as f:
            if f.read() != body:
                out.append(f"site/data/{rel} out of date")
    out += [f"site/data/{rel} has no variant" for rel in leftovers(site, files)]
    return out


if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    site = args[0] if args else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")
    if "--check" in sys.argv:
        bad = stale(site)
        for b in bad:
            print(b)
        print(f"{len(bad)} generated file(s) out of step with {os.path.relpath(source_path(site))}" if bad else "generated files are up to date")
        sys.exit(1 if bad else 0)
    print(f"site/data: index.json, pieces.json and {build(site)} variant files from {os.path.relpath(source_path(site))}")
