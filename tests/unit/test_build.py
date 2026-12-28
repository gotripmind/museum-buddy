import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
MET = 'metropolitan-museum-of-art-new-york'
OTHER = 'another-museum-city'
spec = importlib.util.spec_from_file_location('build', ROOT / 'scripts/build.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class BuildTests(unittest.TestCase):
    def test_schema_assets_and_counts(self):
        manifest, data = module.validate(ROOT / 'content/guides' / MET)
        self.assertEqual(manifest['stats']['stopCount'], 46)
        self.assertEqual(len(data['stops']), 46)

    def test_new_museum_without_app_changes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            shutil.copytree(ROOT / 'apps', root / 'apps')
            shutil.copytree(ROOT / 'content', root / 'content')
            second = root / 'content/guides' / OTHER
            shutil.copytree(root / 'content/guides' / MET, second)
            for name in ('manifest.json', 'data/guide.json', 'assets/attribution.json'):
                data = json.loads((second / name).read_text())
                data['guideId'] = OTHER
                if name == 'manifest.json':
                    data['slug'] = OTHER
                (second / name).write_text(json.dumps(data))
            with self.assertRaisesRegex(ValueError, 'Home catalog'):
                module.build(root)
            catalog = root / 'apps/home/catalog.json'
            data = json.loads(catalog.read_text())
            data['museums'].append(dict(data['museums'][0], slug=OTHER))
            catalog.write_text(json.dumps(data))
            entries = module.build(root)
            self.assertEqual({x['slug'] for x in entries}, {OTHER, MET})
            self.assertEqual(entries[0]['recommendedMinutes'], 330)
            self.assertTrue((root / 'dist/index.html').is_file())
            for slug in (MET, OTHER):
                site = root / 'dist' / slug
                self.assertTrue((site / 'app/main.js').is_file())
                self.assertTrue((site / 'content/guides' / slug / 'data/guide.json').is_file())
                self.assertEqual([x['slug'] for x in json.loads((site / 'guides.json').read_text())], [slug])

    def test_reject_paths(self):
        for path in ('../secret', '/etc/passwd', 'assets/../../secret', 'assets/%2e%2e/a'):
            with self.assertRaises(ValueError):
                module.safe_path(ROOT, path)


if __name__ == '__main__':
    unittest.main()
