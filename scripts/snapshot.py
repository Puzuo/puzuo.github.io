"""Refresh the public site data from a trusted Puzuo checkout."""

import argparse
import json
import os
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory

SITE = Path(__file__).resolve().parents[1]
SVG = "{http://www.w3.org/2000/svg}"


def logos(data):
    """Keep the framework geometry. VitePress selects each theme's own file."""
    root = ET.fromstring(data)
    paths = root.findall(SVG + "path")
    if root.tag != SVG + "svg" or len(paths) != 1 or not paths[0].get("d"):
        raise ValueError("Expected one path in the Puzuo logo")
    for style in root.findall(SVG + "style"):
        root.remove(style)
    ET.register_namespace("", SVG[1:-1])
    ET.indent(root)
    for color in ("black", "white"):
        paths[0].set("fill", color)
        svg = ET.tostring(root, encoding="unicode").replace(" />", "/>")
        yield color, (svg + "\n").encode()


def interfaces(project):
    sys.path.insert(0, str(project))
    from puzuo.cli.main import COMMANDS
    from puzuo.cli.reference import shipped
    from puzuo.core.catalog import BUNDLED_COMPONENTS
    from puzuo.core.discovery import available_components
    from puzuo.core.kinds import SLOTS

    rows = [
        r
        for r in available_components(BUNDLED_COMPONENTS)
        if r.get("name") and shipped(r)
    ]
    rows.sort(key=lambda row: row["name"])
    fields = ("name", "parameters", "description", "requires", "provides", "conflicts")
    components = [
        {
            "id": s.public,
            "field": s.field,
            "zh": s.zh,
            "en": s.en,
            "items": [
                {key: r.get(key) for key in fields}
                for r in rows
                if r["group"] == s.public
            ],
        }
        for s in SLOTS
    ]
    return {
        "components.json": components,
        "commands.json": {key: desc for key, (_, desc) in COMMANDS.items()},
    }


def collect(project, site):
    def read(path):
        source = project / path
        if source.resolve() != source or not source.is_file():
            raise ValueError(f"Missing or linked snapshot input: {path}")
        return source.read_bytes()

    # Never publish ignored or untracked experiments from the checkout.
    tracked = (
        subprocess.check_output(
            ["git", "-C", str(project), "ls-files", "-z", ":(glob)recipes/*/model.yaml"]
        )
        .decode()
        .rstrip("\0")
        .split("\0")
    )
    public = site / "content/public/files"
    stale = [
        p.relative_to(public).as_posix() for p in public.glob("recipes/*/model.yaml")
    ]
    if removed := sorted(set(stale) - set(tracked)):
        raise ValueError(f"Review stale recipes before rebuilding: {removed}")
    files = {}
    for path in (
        "puzuo/schemas/model.schema.json",
        "puzuo/schemas/training.schema.json",
        "recipes/example/request.json",
        *tracked,
    ):
        files[public / path] = read(path)
    for color, svg in logos(read(".github/assets/puzuo-logo.svg")):
        files[site / f"content/public/brand/{color}.svg"] = svg
    for lang, folder in (("zh", "zh-CN/"), ("en", "")):
        files[site / f"content/public/images/{lang}.png"] = read(
            f".github/assets/{folder}canvas.png"
        )
    for name, obj in interfaces(project).items():
        content = json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
        if str(project) in content:
            raise ValueError(f"Found a local path in {name}")
        files[site / "reference" / name] = content.encode()
    return files


def update(site, files, *, check=False):
    changes = {}
    for target, data in files.items():
        if target.resolve() != target or not target.is_relative_to(site):
            raise ValueError(f"Invalid snapshot target: {target}")
        if not target.exists() or target.read_bytes() != data:
            changes[target] = data
    if not changes:
        return
    if check:
        raise SystemExit(
            "Outdated snapshot files:\n"
            + "\n".join(str(p.relative_to(site)) for p in changes)
        )

    # Prepare every replacement before touching public files. Restore previous
    # versions if a filesystem error interrupts the final sequence of renames.
    with TemporaryDirectory(dir=site) as temp:
        staged, replaced = {}, {}
        for i, (target, data) in enumerate(changes.items()):
            target.parent.mkdir(parents=True, exist_ok=True)
            new = Path(temp) / str(i)
            new.write_bytes(data)
            staged[target] = new
        try:
            for target, new in staged.items():
                backup = new.with_suffix(".old") if target.exists() else None
                if backup:
                    target.replace(backup)
                replaced[target] = backup
                new.replace(target)
        except OSError:
            for target, backup in replaced.items():
                if backup:
                    backup.replace(target)
                else:
                    target.unlink(missing_ok=True)
            raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Report outdated files without writing"
    )
    args = parser.parse_args()
    project = Path(os.getenv("PUZUO_DIR", SITE.parent / "Puzuo")).resolve()
    files = collect(project, SITE)
    update(SITE, files, check=args.check)
    print(f"Snapshot up to date ({len(files)} files)")
