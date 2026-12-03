#!/usr/bin/env python3
"""
Koma Cloudflare Pages Clean Deploy Builder
Copies only production PWA web assets into ./dist/ (excluding docs/, tests/, scripts/, AGENTS.md)
and verifies that every entry in sw.js exists inside dist/.
"""

import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")

INCLUDE_FILES = [
    "index.html",
    "favicon.ico",
    "manifest.webmanifest",
    "sw.js",
]

INCLUDE_DIRS = [
    "css",
    "js",
    "assets",
]


def main():
    if os.path.exists(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST, exist_ok=True)

    copied = 0
    for rel in INCLUDE_FILES:
        src = os.path.join(ROOT, rel)
        if not os.path.exists(src):
            print(f"ERROR: Missing required file: {rel}", file=sys.stderr)
            sys.exit(1)
        shutil.copy2(src, os.path.join(DIST, rel))
        copied += 1

    for d in INCLUDE_DIRS:
        src_dir = os.path.join(ROOT, d)
        dst_dir = os.path.join(DIST, d)
        if not os.path.isdir(src_dir):
            print(f"ERROR: Missing required directory: {d}", file=sys.stderr)
            sys.exit(1)
        shutil.copytree(
            src_dir,
            dst_dir,
            ignore=shutil.ignore_patterns(".DS_Store", "*.map", "__pycache__"),
        )
        for _, _, files in os.walk(dst_dir):
            copied += len(files)

    # Verify sw.js asset manifest matches dist/
    with open(os.path.join(DIST, "sw.js"), "r", encoding="utf-8") as f:
        sw_text = f.read()
    assets = re.findall(r"'(\./[^']*)'", sw_text)
    missing = [a for a in assets if a != "./" and not os.path.exists(os.path.join(DIST, a[2:]))]
    if missing:
        print(f"ERROR: sw.js references missing dist files: {missing}", file=sys.stderr)
        sys.exit(1)

    total_bytes = sum(
        os.path.getsize(os.path.join(dp, fn))
        for dp, _, fns in os.walk(DIST)
        for fn in fns
    )
    print(f"DEPLOY_BUILD_OK: {copied} files ({total_bytes // 1024} KB) -> {DIST}")
    print(f"SW_MANIFEST_VERIFIED: {len(assets)} cached assets")


if __name__ == "__main__":
    main()
