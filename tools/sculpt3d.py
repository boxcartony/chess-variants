"""Sculpt the 3D fairy figures and write them to site/models/<id>.bin (see tools/sculpt_kit.py).

  python3 tools/sculpt3d.py            # every figure
  python3 tools/sculpt3d.py camel duck # some
  python3 tools/sculpt3d.py --list
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sculpt_figures  # noqa: E402,F401  (registers the figures)
from sculpt_kit import MODELS, run  # noqa: E402

if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["--list"]:
        print("\n".join(sorted(MODELS)))
    else:
        run(args or sorted(MODELS))
