#!/usr/bin/env python3
"""Check that GitHub Pages is serving the site files at their full size.

The 13 Dec 2026 Pages deploy reported success but published index.html as
0 bytes (ETag suffix "-0"). This script compares each published file with
the copy in the repository and fails if any file is missing or truncated.
"""

from __future__ import annotations

import argparse
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

SKIP_DIRS = {".git", ".github"}
DEFAULT_BASE = "https://claussen01.github.io/prairie-ai-consulting/"
HOMEPAGE_TITLE = (
    "Prairie AI Consulting | AI assistants for small businesses in southwest Minnesota"
)


def repo_files(root: Path) -> dict[str, int]:
    files: dict[str, int] = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [name for name in dirnames if name not in SKIP_DIRS]
        for name in filenames:
            path = Path(dirpath) / name
            rel = path.relative_to(root).as_posix()
            files[rel] = path.stat().st_size
    return files


def fetch(url: str) -> tuple[int, bytes]:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "prairie-ai-pages-check",
            "Cache-Control": "no-cache",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.status, response.read()


def live_url(base: str, rel: str) -> str:
    if rel == "index.html":
        return base
    return urllib.request.urljoin(base, rel)


def check_once(root: Path, base: str) -> list[str]:
    problems: list[str] = []
    expected = repo_files(root)
    if "index.html" not in expected:
        return ["repository is missing index.html"]
    if expected["index.html"] == 0:
        problems.append("repository index.html is empty")

    for rel, size in sorted(expected.items()):
        url = live_url(base, rel)
        try:
            status, body = fetch(url)
        except urllib.error.HTTPError as exc:
            problems.append(f"{rel}: HTTP {exc.code} from {url}")
            continue
        except Exception as exc:  # noqa: BLE001 - report any fetch failure
            problems.append(f"{rel}: failed to fetch {url}: {exc}")
            continue
        if status != 200:
            problems.append(f"{rel}: HTTP {status} from {url}")
            continue
        if len(body) != size:
            problems.append(
                f"{rel}: live size {len(body)} bytes, repository size {size} bytes"
            )
            continue
        if rel == "index.html":
            text = body.decode("utf-8", errors="replace")
            if HOMEPAGE_TITLE not in text:
                problems.append("index.html: live homepage is missing the expected title")
    return problems


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", help="repository root")
    parser.add_argument("--base-url", default=DEFAULT_BASE, help="published site URL")
    parser.add_argument("--tries", type=int, default=12)
    parser.add_argument("--wait", type=float, default=15)
    parser.add_argument(
        "--repo-only",
        action="store_true",
        help="only check that repository site files are present and non-empty",
    )
    args = parser.parse_args()

    root = Path(args.root).resolve()
    expected = repo_files(root)
    required = ["index.html", "styles.css", "script.js", "favicon.svg"]
    missing = [name for name in required if name not in expected]
    empty = [name for name in required if expected.get(name, 0) == 0]
    if missing or empty:
        if missing:
            print("missing repository files:", ", ".join(missing))
        if empty:
            print("empty repository files:", ", ".join(empty))
        return 1

    index_text = (root / "index.html").read_text(encoding="utf-8")
    if HOMEPAGE_TITLE not in index_text:
        print("repository index.html is missing the expected title")
        return 1

    print("repository site files:")
    for rel, size in sorted(expected.items()):
        print(f"  {rel}: {size} bytes")

    if args.repo_only:
        print("repository homepage check passed")
        return 0

    last_problems: list[str] = []
    for attempt in range(1, args.tries + 1):
        last_problems = check_once(root, args.base_url.rstrip("/") + "/")
        if not last_problems:
            print(f"live site check passed on attempt {attempt}")
            return 0
        print(f"attempt {attempt}/{args.tries} failed:")
        for problem in last_problems:
            print(f"  {problem}")
        if attempt < args.tries:
            time.sleep(args.wait)

    print("live GitHub Pages site does not match the repository")
    return 1


if __name__ == "__main__":
    sys.exit(main())
