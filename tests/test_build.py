import csv
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from build import ROOT, build, metadata
from print_prices import read_urban_months


class BuildTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        shutil.copytree(ROOT / "web", self.root / "web")
        shutil.copyfile(ROOT / "tool.json", self.root / "tool.json")
        shutil.copyfile(ROOT / "README.md", self.root / "README.md")

    def edit(self, **changes):
        tool = json.loads((self.root / "tool.json").read_text())
        tool.update(changes)
        (self.root / "tool.json").write_text(json.dumps(tool))

    def test_build_is_scoped_to_web_and_escapes_metadata(self):
        (self.root / "private.txt").write_text("must not publish")
        self.edit(title='<img src=x onerror="bad()">')
        build(self.root)
        page = (self.root / "dist/index.html").read_text()
        self.assertIn('<h1>&lt;img src=x onerror=&quot;bad()&quot;&gt;</h1>', page)
        self.assertNotIn('<img src=x', page)
        self.assertNotIn('{{', page)
        self.assertIn('href="./style.css"', page)
        self.assertFalse((self.root / "dist/private.txt").exists())
        self.assertTrue((self.root / "dist/.nojekyll").exists())

    def test_province_pages_cover_the_directory_and_keep_missing_items_unknown(self):
        path = self.root / "web/data/edition.json"
        data = json.loads(path.read_text())
        data["tables"]["scanner"]["regions"]["Ontario"]["values"]["butter"][-1] = None
        path.write_text(json.dumps(data))
        build(self.root)
        dist = self.root / "dist"
        urls = [node.text for node in ET.parse(dist / "sitemap.xml").iterfind(".//{*}loc")]
        base = "https://coolcode.ca/pantryprices/"
        self.assertEqual(len(set(urls)), 14)
        self.assertEqual(sum(url.startswith(base + "provinces/") for url in urls), 11)
        for url in urls:
            self.assertIn(f'rel="canonical" href="{url}"',
                          (dist / url.removeprefix(base) / "index.html").read_text())
        ontario = (dist / "provinces/ontario/index.html").read_text()
        self.assertIn("A complete total is unavailable", ontario)
        self.assertIn('basketRegion=Ontario', ontario)
        self.assertNotIn("below the Canadian basket", ontario)
        self.assertNotIn("Whitehorse", (dist / "sitemap.xml").read_text())

    def test_archived_months_match_committed_capture_and_published_years(self):
        edition = json.loads((ROOT / "web/data/edition.json").read_text())
        series = read_urban_months()
        self.assertEqual(series, edition["tables"]["urbanMonthly"])
        region = series["regions"]["Urban Canada"]
        self.assertEqual(len(region["periods"]), 240)
        self.assertEqual(series["count"], 720)
        for item, prices in region["values"].items():
            for offset in range(0, 240, 12):
                year = region["periods"][offset][:4]
                printed = edition["items"][item]["prices"][year]
                self.assertLessEqual(abs(sum(prices[offset:offset + 12]) / 12 - printed), 0.12, (item, year))

    def test_history_pages_include_real_prices_and_a_complete_csv(self):
        build(self.root)
        dist = self.root / "dist"
        directory = (dist / "history/index.html").read_text()
        worked = (dist / "history/1947-grocery-basket/index.html").read_text()
        self.assertIn('Eggs cost 21.2¢ less', directory)
        self.assertIn('43.5¢', directory)
        self.assertIn('64.7¢', directory)
        self.assertEqual(directory.count(">Compare 19"), 20)
        self.assertIn("101.4¢", worked)
        self.assertIn("135.1¢", worked)
        self.assertIn("+23.2¢", worked)
        self.assertIn("from=1947-01&amp;to=1947-12", worked)
        self.assertIn("#page=26", worked)
        with (dist / "data/urban-monthly-prices.csv").open() as source:
            rows = list(csv.DictReader(source))
        self.assertEqual(len(rows), 240)
        self.assertEqual(rows[-1]["month"], "1959-12")
        self.assertEqual(float(rows[0]["eggs_dozen_cents"]), 33.4)

    def test_url_matches_tool_id(self):
        self.edit(url="/different/")
        with self.assertRaises(ValueError): metadata(self.root)

    def test_requires_a_source_sentence_and_a_guide_note(self):
        (self.root / "README.md").write_text("# A tool")
        with self.assertRaisesRegex(ValueError, "README note"):
            metadata(self.root)
        self.edit(data_info={"mode": "local", "detail": ""})
        with self.assertRaisesRegex(ValueError, "homepage card"):
            metadata(self.root)

    def test_browser_access_is_explicit(self):
        self.edit(access="install")
        with self.assertRaisesRegex(ValueError, "immediately usable"):
            metadata(self.root)

    def test_failed_build_keeps_existing_output(self):
        build(self.root)
        existing = (self.root / "dist/index.html").read_bytes()
        self.edit(source="javascript:bad()")
        with self.assertRaises(ValueError): build(self.root)
        self.assertEqual((self.root / "dist/index.html").read_bytes(), existing)


if __name__ == "__main__": unittest.main()
