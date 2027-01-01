"""Report links in the Markdown files that point to missing local files."""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LINK = re.compile(r'\]\(([^)\s]+)\)|<img[^>]*\ssrc="([^"]+)"')


def broken_links():
    for page in sorted(ROOT.rglob("*.md")):
        for match in LINK.finditer(page.read_text(encoding="utf-8")):
            target = (match[1] or match[2]).split("#")[0]
            if not target or re.match(r"[a-z]+:", target):
                continue  # a heading on the same page, or a web address
            if not (page.parent / target).exists():
                yield f"{page.relative_to(ROOT)}: {target}"


if __name__ == "__main__":
    broken = list(broken_links())
    print("\n".join(broken) or "All local links work")
    sys.exit(bool(broken))
