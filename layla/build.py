#!/usr/bin/env python3
"""Pack layla/src/page.html and its assets into one self-contained layla/index.html.

Usage: python3 layla/build.py
"""
import base64
import pathlib
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = SRC / "assets"

MIME = {".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2"}

TOKENS = {
    "POSTER": "poster.webp",
    "GRIDDLE": "griddle.jpg",
    "CAKE": "cake.webp",
    "STRAWBERRY": "strawberry.svg",
    "BANANA": "banana.svg",
    "BLUEBERRY": "blueberry.svg",
    "RASPBERRY": "raspberry.svg",
    "MARSH_W": "marsh-white.svg",
    "MARSH_P": "marsh-pink.svg",
    "F_ALEX_AR": "alexandria-arabic.woff2",
    "F_ALEX_LAT": "alexandria-latin.woff2",
    "F_GEIST": "geist-latin.woff2",
    "F_SERIF": "instrument-serif-italic.woff2",
}


def data_uri(name: str) -> str:
    path = ASSETS / name
    mime = MIME[path.suffix]
    if mime == "image/svg+xml":
        text = " ".join(path.read_text(encoding="utf-8").split())
        # '#' must be escaped (it would start a URL fragment) and quotes too (the URI sits in JS and HTML strings)
        return "data:image/svg+xml," + urllib.parse.quote(text, safe=" =:/,;().-")
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def main() -> None:
    html = (SRC / "page.html").read_text(encoding="utf-8")
    html = html.replace("%%LICENSE%%", (SRC / "FONT-LICENSES.txt").read_text(encoding="utf-8").strip())
    for clip in ("a", "b"):
        count = len(list((ROOT / "frames" / clip).glob("*.webp")))
        if not count:
            raise SystemExit(f"no frames in layla/frames/{clip}; run layla/make_frames.sh first")
        html = html.replace(f"%%FRAMES_{clip.upper()}%%", str(count))
    for token, name in TOKENS.items():
        needle = f"%%{token}%%"
        if needle not in html:
            raise SystemExit(f"token {needle} not found in page.html")
        html = html.replace(needle, data_uri(name))
    if "%%" in html.replace("100%%", ""):
        left = html[html.index("%%") - 40: html.index("%%") + 40]
        raise SystemExit(f"unreplaced token near: {left!r}")
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT.parent)} ({out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
