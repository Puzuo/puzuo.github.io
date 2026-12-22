"""Refresh the website's public interface data from a trusted Puzuo checkout."""
import json
import os
import shutil
import sys
import subprocess
from pathlib import Path

site = Path(__file__).resolve().parents[1]
project = Path(os.getenv("PUZUO_DIR", site.parent / "Puzuo")).resolve()
sys.path.insert(0, str(project))
from puzuo.cli.main import COMMANDS
from puzuo.cli.reference import shipped
from puzuo.core.kinds import SLOTS
from puzuo.core.discovery import available_components
from puzuo.core.catalog import BUNDLED_COMPONENTS

def write(name, obj):
    content = json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
    if str(project) in content:
        raise ValueError("Found a local path in public metadata")
    (site / "reference" / name).write_text(content)

rows = [r for r in available_components(BUNDLED_COMPONENTS) if r.get("name") and shipped(r)]
fields = ("name", "parameters", "description", "requires", "provides", "conflicts")
write("components.json", [
    dict(id=s.public, field=s.field, zh=s.zh, en=s.en, items=[
        {key:r.get(key) for key in fields}
        for r in sorted(rows, key=lambda row: row["name"]) if r["group"] == s.public
    ]) for s in SLOTS
])
write("commands.json", {key: desc for key, (_, desc) in COMMANDS.items()})
assets = project / ".github/assets"
logo = (assets / "puzuo-logo.svg").read_text()
assert logo.count("#446A58") == 1
for color in ("black", "white"):
    (site / f"content/public/brand/{color}.svg").write_text(logo.replace("#446A58", color))
for lang, folder in (("zh", "zh-CN"), ("en", "")):
    shutil.copyfile(assets / folder / "canvas.png", site / f"content/public/images/{lang}.png")
# Never pick up ignored or untracked local experiments in a checkout.
tracked = subprocess.check_output(
    ["git", "-C", str(project), "ls-files", "recipes/*/model.yaml"], text=True
).splitlines()
public = site / "content/public/files"
stale = [p for p in public.glob("recipes/*/model.yaml") if p.relative_to(public).as_posix() not in tracked]
if stale:
    raise ValueError(f"Review stale recipes before rebuilding: {stale}")
for path in ("puzuo/schemas/model.schema.json", "puzuo/schemas/training.schema.json",
             "recipes/example/request.json", *tracked):
    source = project / path
    if source.is_symlink() or not source.resolve().is_relative_to(project):
        raise ValueError(path)
    target = public / path
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
