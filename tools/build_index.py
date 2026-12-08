"""Regenerate site/data/index.json (the slim list the home, browse and tree screens load) from site/data/variants.json.

python3 tools/build_index.py [SITE_DIR]          default SITE_DIR: the site/ folder next to tools/

variants.json stays the single source of truth; run this after every change to it.
"""
import json
import os
import sys

TOP = ["id", "name", "aka", "tagline", "family", "year", "best_for", "reasons_to_play", "difficulty", "minutes"]
EQUIPMENT = ["players", "boards", "alt_boards", "standard_sets", "pieces", "fairy", "tokens", "dice", "clock", "other"]
SETUP = ["randomized", "placement"]
TAIL = ["status", "lineage", "traits", "art", "play"]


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


def build(site):
    with open(os.path.join(site, "data", "variants.json"), encoding="utf-8") as f:
        data = json.load(f)
    index = {"version": data.get("version"), "updated_round": data.get("updated_round"),
             "variants": [slim(v) for v in data.get("variants", [])]}
    with open(os.path.join(site, "data", "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
    return len(index["variants"])


if __name__ == "__main__":
    site = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")
    print(f"index.json: {build(site)} variants")
