"""Exercise snapshot maintenance without installing the model runtime."""

import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from scripts.snapshot import SITE, SVG, collect, logos, update


class SnapshotTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()

    def test_logo_respects_site_theme_independently_of_os(self):
        black = (SITE / "content/public/brand/black.svg").read_text()
        style = "<style>@media (prefers-color-scheme: dark) { path { fill: white; } }</style>"
        adaptive = black.replace("<path ", style + "<path ")
        variants = dict(logos(adaptive))
        self.assertEqual(set(variants), {"black", "white"})
        for color, data in variants.items():
            self.assertEqual(
                data, (SITE / f"content/public/brand/{color}.svg").read_bytes()
            )
            self.assertIsNone(ET.fromstring(data).find(SVG + "style"))

    def test_rejects_missing_path(self):
        with self.assertRaisesRegex(ValueError, "one path"):
            dict(logos('<svg xmlns="http://www.w3.org/2000/svg"/>'))

    def test_stale_recipe_requires_review(self):
        old = self.root / "content/public/files/recipes/old/model.yaml"
        old.parent.mkdir(parents=True)
        old.write_bytes(b"keep")
        with (
            patch(
                "scripts.snapshot.subprocess.check_output",
                return_value=b"recipes/new/model.yaml\0",
            ),
            self.assertRaisesRegex(ValueError, "recipes/old"),
        ):
            collect(self.root, self.root)
        self.assertEqual(old.read_bytes(), b"keep")

    def test_check_never_writes(self):
        path = self.root / "components.json"
        with self.assertRaisesRegex(SystemExit, "components.json"):
            update(self.root, {path: b"[]"}, check=True)
        self.assertFalse(path.exists())
        update(self.root, {path: b"[]"})
        update(self.root, {path: b"[]"}, check=True)

    def test_rollback_on_replace_failure(self):
        old, new, last = (self.root / name for name in ("old", "new", "last"))
        old.write_bytes(b"before")
        last.write_bytes(b"untouched")
        replace = Path.replace

        def fail_once(source, target):
            if target == last and source.name == "2":
                raise OSError("interrupted")
            return replace(source, target)

        with (
            patch.object(Path, "replace", fail_once),
            self.assertRaisesRegex(OSError, "interrupted"),
        ):
            update(self.root, {old: b"after", new: b"created", last: b"modified"})
        self.assertEqual(old.read_bytes(), b"before")
        self.assertEqual(last.read_bytes(), b"untouched")
        self.assertFalse(new.exists())
