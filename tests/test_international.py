"""Protect source identity, numeric units, period coverage and nulls."""
from pathlib import Path
import json
import sys
import unittest
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import international as archive


class InternationalTests(unittest.TestCase):
    def test_dated_snapshot_and_series(self):
        data = json.loads((archive.ROOT/'web/data/international.json').read_text())
        self.assertEqual(data['months'], archive.MONTHS)
        self.assertEqual(set(data['products']), set(archive.PRODUCTS))
        for key, spec in data['products'].items():
            self.assertEqual(spec['usCode'], 'APU0000'+archive.PRODUCTS[key][3][0])
            self.assertEqual(spec['ukCode'], archive.PRODUCTS[key][4][0])
            for side in ['uk', 'us']:
                self.assertEqual(len(spec[side]), len(archive.MONTHS))
                self.assertTrue(all(x is None or x > 0 for x in spec[side]))
        for name in archive.SOURCES:
            self.assertEqual(data['sources'][name]['url'],archive.SOURCES[name])
            self.assertRegex(data['sources'][name]['sha256'],r'^[a-f0-9]{64}$')

    def test_incomplete_or_changed_inputs_are_rejected(self):
        with self.assertRaises(ValueError):
            archive.parse_bls(b'APU0000702111\t0000\t702111\tChanged unit',b'')
        with self.assertRaises(ValueError):
            archive.parse_ons(b'Title,Wrong product\nCDID,CZOH\n')
        records = {'A': {}}
        archive.save(records,'A','2018-01','')
        self.assertFalse(records['A'])
        archive.save(records,'A','2018-01','0.234')
        for date, value in [('2018-01','0.111'),('2019-01','NaN'),('2019-01','0')]:
            with self.assertRaises(ValueError):
                archive.save(records,'A',date,value)
