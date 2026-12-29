from copy import deepcopy
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / ".agents" / "skills" / "voxel-lyric-director"
sys.path.insert(0, str(SKILL / "scripts"))
from storyboard import check

class ProjectTests(unittest.TestCase):
    def setUp(self):
        self.board = json.loads((SKILL / "assets/board.json").read_text(encoding="utf-8"))

    def test_review_targets(self):
        rows, targets, warnings = check(self.board)
        self.assertEqual(len(rows), 6)
        self.assertEqual((targets[0], targets[-1]), (0, 209))
        self.assertFalse(warnings)

    def test_reject_broken_cues(self):
        for field, value in [("ids", [1,0]), ("anchor","caption"), ("read",[.5,1.7])]:
            with self.subTest(field=field):
                board = deepcopy(self.board)
                board["beats"][0][field] = value
                with self.assertRaises(ValueError):
                    check(board)

    def test_reject_lost_continuity(self):
        self.board["beats"][1]["before"] = "unrelated state"
        with self.assertRaisesRegex(ValueError, "continuity"):
            check(self.board)

    def test_reject_spelling_drift(self):
        self.board["cues"][1][1] = "incorrect"
        with self.assertRaisesRegex(ValueError, "spelling"):
            check(self.board)

    def test_license_and_dependency_notices(self):
        self.assertEqual((ROOT / "LICENSE").read_bytes(), (SKILL / "LICENSE").read_bytes())
        for name in ("Baloo2-OFL.txt", "three.js-MIT.txt"):
            notice = SKILL / "assets/vendor" / name
            self.assertIn("Copyright", notice.read_text(encoding="utf-8"))
            self.assertIn(name, (ROOT / "THIRD_PARTY_NOTICES.md").read_text(encoding="utf-8"))

    def test_local_links(self):
        for folder in (ROOT, SKILL, SKILL / "references"):
            for doc in folder.glob("*.md"):
                for link in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
                    if not link.startswith(("http:", "https:", "#")):
                        self.assertTrue((doc.parent / link).exists(), (doc.name,link))

if __name__ == "__main__":
    unittest.main()
