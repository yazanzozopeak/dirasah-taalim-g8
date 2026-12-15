"""Validate Dirasah's static sources and optionally build a clean preview."""
import argparse
import json
import shutil
import tempfile
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
PREFIX = "https://yazanzozopeak.github.io/dirasah-taalim-g8/"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.references = set(), []
        self.canonical = None
        self.schema = []
        self.in_schema = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        for attr in ("href", "src"):
            if attrs.get(attr):
                self.references.append((attrs[attr], tag))
        self.in_schema = tag == "script" and attrs.get("type") == "application/ld+json"

    def handle_data(self, data):
        if self.in_schema:
            self.schema.append(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_schema = False


def validate(root):
    pages, errors = {}, []
    files = {".nojekyll", "sitemap.xml", "llms.txt"}
    for path in sorted(root.glob("*.html")):
        page = Page()
        page.feed(path.read_text(encoding="utf8"))
        pages[path.name] = page
        files.add(path.name)
        try:
            for value in page.schema:
                json.loads(value)
        except ValueError as e:
            errors.append(f"{path.name}: invalid JSON-LD: {e}")
    expected = {PREFIX + ("" if path == "index.html" else path) for path in pages}
    for name in ("index.html", "sitemap.html"):
        if name not in pages:
            errors.append(f"Missing required page: {name}")
    for name, page in pages.items():
        canonical = PREFIX + ("" if name == "index.html" else name)
        if page.canonical != canonical:
            errors.append(f"{name}: expected canonical {canonical}")
        for raw, tag in page.references:
            if raw.startswith(PREFIX):
                target = urlsplit(raw[len(PREFIX):])
            else:
                target = urlsplit(raw)
                if target.scheme or target.netloc:
                    continue
            path = unquote(target.path)
            if path.startswith("/") or ".." in PurePosixPath(path).parts:
                errors.append(f"{name}: path escapes project: {raw}")
                continue
            dest = ("index.html" if raw.startswith(PREFIX) else name) if not path else str(PurePosixPath(path))
            if path in (".", "./"):
                dest = "index.html"
            if not (root / dest).is_file():
                errors.append(f"{name}: missing destination {raw}")
                continue
            files.add(dest)
            if tag == "a" and target.fragment and dest in pages and unquote(target.fragment) not in pages[dest].ids:
                errors.append(f"{name}: missing anchor {raw}")
    try:
        xml = ElementTree.parse(root / "sitemap.xml")
        locs = [node.text for node in xml.findall(".//{*}loc")]
        if len(locs) != len(set(locs)) or set(locs) != expected:
            errors.append("Sitemap URLs do not match published HTML pages.")
    except (OSError, ElementTree.ParseError) as e:
        errors.append(f"Sitemap: {e}")
    try:
        index = (root / "llms.txt").read_text(encoding="utf8")
        for url in sorted(expected):
            if f"({url})" not in index:
                errors.append(f"llms.txt is missing {url}")
    except OSError as e:
        errors.append(str(e))
    files.update(p.name for p in root.glob("*.md") if p.name != "README.md")
    if not (root / ".nojekyll").is_file():
        errors.append("Missing .nojekyll")
    return files, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Build into a new folder; existing paths are never overwritten")
    args = parser.parse_args()
    files, errors = validate(ROOT)
    if errors:
        parser.exit(1, "\n".join(errors) + "\n")
    if args.out:
        out = args.out.resolve()
        if out.exists():
            parser.error("Output already exists. Choose a new directory.")
        out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=out.parent, prefix="dirasah-build-") as tmp:
            stage = Path(tmp) / "site"
            stage.mkdir()
            for name in sorted(files):
                dest = stage / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / name, dest)
            stage.rename(out)
        print(f"Built {len(files)} static files: {out}")
    else:
        print(f"Validated {len(files)} static files and all HTML routes.")


if __name__ == "__main__":
    main()

