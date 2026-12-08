#!/bin/bash
# Setup script for the project's cloud environment (Project settings > Environment > the environment > Setup script).
# Cloud sessions already have Python, Node 22 and Chrome for Testing at $CHROME_PATH (/usr/bin/google-chrome).
# The judge only needs the Playwright Python package; it drives that Chrome when Playwright has no browser of its own.
pip install --break-system-packages playwright >/dev/null 2>&1 || pip install playwright >/dev/null 2>&1 || true
exit 0
