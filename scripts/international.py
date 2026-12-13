"""Build the closed US and UK monthly price comparison without API keys."""
from __future__ import annotations

from argparse import ArgumentParser
from calendar import month_abbr
import csv
from datetime import datetime, timezone
import hashlib
import io
import json
from pathlib import Path
import re
import tempfile
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'bls-series': 'https://download.bls.gov/pub/time.series/ap/ap.series',
    'bls-food': 'https://download.bls.gov/pub/time.series/ap/ap.data.3.Food',
    'mm23.csv': 'https://www.ons.gov.uk/file?uri=/economy/inflationandpriceindices/datasets/consumerpriceindices/current/mm23.csv',
}
# Quantities are expressed in the unit printed next to each control.
LB = 0.45359237
PRODUCTS = {
    'bread': ('Bread', 'g', 675,
              ('702111', 'Bread, white, pan, per lb.', LB*1000),
              ('CZOH', 'Bread: white loaf, sliced, 800g', 800)),
    'eggs': ('Eggs', 'eggs', 12,
             ('708111', 'Eggs, grade A, large, per doz.', 12),
             ('J428', 'Eggs, per dozen', 12)),
    'milk': ('Milk', 'L', 1,
             ('709112', 'Milk, fresh, whole, fortified, per gal.', 3.785411784),
             ('CZNT', 'Milk: Pasteurised, per pint', 0.56826125)),
    'butter': ('Butter', 'g', 454,
               ('FS1101', 'Butter, stick, per lb.', LB*1000),
               ('KW9B', 'Butter Block, per 250g', 250)),
    'bananas': ('Bananas', 'kg', 1,
                ('711211', 'Bananas, per lb.', LB),
                ('CZMV', 'Bananas, per Kg', 1)),
    'potatoes': ('Potatoes', 'kg', 4.54,
                 ('712112', 'Potatoes, white, per lb.', LB),
                 ('VKYY', 'Potatoes, old white, per kg', 1)),
    'sugar': ('Sugar', 'kg', 2,
              ('715211', 'Sugar, white, all sizes, per lb.', LB),
              ('CZNN', 'Sugar: Granulated, per Kg', 1)),
    'flour': ('Flour', 'kg', 2.5,
              ('701111', 'Flour, white, all purpose, per lb.', LB),
              ('CZOC', 'Flour: self raising, per 1.5 Kg', 1.5)),
    'beef': ('Ground beef', 'g', 1000,
             ('703112', 'Ground beef, 100% beef, per lb.', LB*1000),
             ('CZPI', 'Beef: home-killed, best beef mince, per Kg', 1000)),
}
OLD_EGGS = ('CZNU', 'Eggs: size 4 (55-60g), per dozen', 12)
EGG_BREAK = '2022-02'
MONTHS = [f'{y}-{m:02d}' for y in range(1995, 2026) for m in range(1, 13) if (y, m) <= (2025, 1)]
UK_MONTHS = {name.upper(): str(i).zfill(2) for i, name in enumerate(month_abbr) if i}


def take(name, directory):
    if directory:
        return (directory/name).read_bytes()
    req = Request(SOURCES[name], headers={'User-Agent': 'CoolCode.ca Pantry Prices/1.0 (https://coolcode.ca/pantryprices/)'})
    with urlopen(req, timeout=90) as response:
        return response.read()


def save(records, code, month, value):
    if month not in MONTHS:
        return
    if month in records[code]:
        raise ValueError(f'Duplicate {code} at {month}')
    if not value or value == '-':
        return
    if not re.fullmatch(r'\d+(\.\d+)?', value) or float(value) <= 0:
        raise ValueError(f'Check {code} at {month}: {value}')
    records[code][month] = float(value)


def parse_bls(labels, values):
    records = {}
    specs = {'APU0000'+code: title for _, _, _, (code, title, _), _ in PRODUCTS.values()}
    for row in csv.reader(io.StringIO(labels.decode('utf-8-sig')), delimiter='\t'):
        if not row or row[0].strip() not in specs:
            continue
        code = row[0].strip()
        if (not row[3].startswith(specs[code]) or 'in U.S. city average' not in row[3]
                or row[1] != '0000' or 'not seasonally adjusted' not in row[3] or code in records):
            raise ValueError(f'Check US series definition: {code}')
        records[code] = {}
    if set(records) != set(specs):
        raise ValueError('Expected BLS series are missing')
    for row in csv.reader(io.StringIO(values.decode('utf-8-sig')), delimiter='\t'):
        if row and row[0].strip() in records and re.fullmatch(r'M(0[1-9]|1[0-2])', row[2]):
            save(records, row[0].strip(), row[1]+'-'+row[2][1:], row[3].strip())
    return records


def parse_ons(values):
    rows = csv.reader(io.TextIOWrapper(io.BytesIO(values), encoding='utf-8-sig'))
    titles, codes = next(rows), next(rows)
    columns = {}
    for code, expected, _ in [p[4] for p in PRODUCTS.values()] + [OLD_EGGS]:
        if codes.count(code) != 1:
            raise ValueError(f'Expected one ONS column for {code}')
        i = codes.index(code)
        if titles[i].split(' - ')[-1].rstrip(', ') != expected or 'price' not in titles[i].lower():
            raise ValueError(f'Check UK series definition: {code} {titles[i]}')
        columns[code] = i
    records = {code: {} for code in columns}
    for row in rows:
        if not row or not re.fullmatch(r'\d{4} [A-Z]{3}', row[0]):
            continue
        year, name = row[0].split()
        month = year + '-' + UK_MONTHS[name]
        for code, pos in columns.items():
            save(records, code, month, row[pos].strip())
    if not (max(records[OLD_EGGS[0]]) == '2022-01' and min(records['J428']) == EGG_BREAK):
        raise ValueError('Review UK egg series boundary')
    return records


def build(raw, retrieved):
    us = parse_bls(raw['bls-series'], raw['bls-food'])
    uk = parse_ons(raw['mm23.csv'])
    products = {}
    for key, (label, unit, ca_size, bls, ons) in PRODUCTS.items():
        code = 'APU0000'+bls[0]
        values = us[code]
        local = uk[ons[0]]
        spec = dict(label=label, unit=unit, caSize=ca_size, usSize=bls[2], ukSize=ons[2],
                    usCode=code, ukCode=ons[0], usName=bls[1], ukName=ons[1])
        if key == 'eggs':
            spec.update(ukBefore=OLD_EGGS[0], ukBeforeName=OLD_EGGS[1], change=EGG_BREAK)
            local = {**uk[OLD_EGGS[0]], **local}
        # US prices in dollars and British prices in pence retain their native scale.
        if (len(local) != (144 if key == 'butter' else len(MONTHS)) or
                len(values) < (82 if key == 'butter' else 355) or
                MONTHS[-1] not in values or MONTHS[-1] not in local):
            raise ValueError(f'Truncated historical file: check {key}')
        spec.update(us=[values.get(m) for m in MONTHS], uk=[local.get(m) for m in MONTHS])
        products[key] = spec
    return dict(retrieved=retrieved, start=MONTHS[0], end=MONTHS[-1], months=MONTHS,
                sources={name: dict(url=SOURCES[name], sha256=hashlib.sha256(data).hexdigest())
                         for name, data in raw.items()}, products=products)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--source-dir', type=Path, help='Local bls-series, bls-food and mm23.csv files')
    args = parser.parse_args()
    snapshot = build({k: take(k, args.source_dir) for k in SOURCES}, datetime.now(timezone.utc).date().isoformat())
    dest = ROOT/'web/data/international.json'
    with tempfile.NamedTemporaryFile('w', encoding='utf-8', dir=dest.parent, delete=False) as temp:
        json.dump(snapshot, temp, separators=(',', ':'))
        temp.write('\n')
    Path(temp.name).replace(dest)
    print(snapshot['start'], snapshot['end'], len(snapshot['products']), 'products')
