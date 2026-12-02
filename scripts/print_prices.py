"""Read the reviewed year-only columns of Canada's printed retail price tables."""
import csv
import json
from source_io import ROOT, archives


def read_print_series(yearbook=False):
    filename = "yearbook-prices.csv" if yearbook else "postwar-prices.csv"
    allowed = {source["url"] for source in archives()[1:]}
    packages, rows, citations = {}, {}, {}
    with (ROOT / "sources" / filename).open(encoding="utf-8", newline="") as source:
        for row in csv.DictReader(source):
            year, item, url = row["period"], row["item"], row["source_url"]
            number, price = int(row["pdf_page"]), float(row["cents"])
            if url not in allowed or number < 1 or price <= 0 or len(year) != 4 or not year.isdigit():
                raise ValueError("Invalid price or unreviewed archive citation")
            spec = {"label": row["label"], "unit": row["unit"]}
            if packages.setdefault(item, spec) != spec or item in rows.setdefault(year, {}):
                raise ValueError("Inconsistent unit or duplicate printed price")
            rows[year][item] = price
            citations.setdefault(year, {})[item] = dict(url=url, page=number)
    periods = sorted(rows)
    if not periods or (not yearbook and any(set(prices) != set(packages) for prices in rows.values())):
        raise ValueError("Incomplete printed annual observations")
    values = {item: [rows[year].get(item) for year in periods] for item in packages}
    geography = "Canada" if yearbook else "Urban Canada"
    postwar_method = "Published annual retail price averages for urban Canada. Butter is first-grade creamery; bread is white, wrapped and sliced; flour is white all-purpose; eggs are fresh Grade A large. Sugar is granulated. Prices are cents per pound or dozen."
    yearbook_method = "Statistics Canada aligned ten package sizes for 1935 and 2008 in Table 25.b. The default basket is one of each. The article also gives individual egg and milk observations for 1960 and 1985. Other items in those years have no reported price. Quart milk and partly skimmed milk are separate specifications."
    return dict(label="Canada Year Book benchmarks" if yearbook else "Printed urban food tables", frequency="annual", start=periods[0], end=periods[-1],
                count=sum(len(values) for values in rows.values()), source=next(iter(citations[periods[0]].values()))["url"],
                method=yearbook_method if yearbook else postwar_method,
                packages=packages, references=citations, regions={geography: {"periods": periods, "values": values}})


def read_urban_months():
    """Read three monthly comparable-price columns from the 1960 urban food report."""
    periods = [f"{year}-{month:02d}" for year in range(1940, 1960) for month in range(1, 13)]
    packages = {
        "butter": {"label": "Butter", "unit": "lb", "page": 23},
        "bread": {"label": "Bread", "unit": "lb", "page": 52},
        "eggs": {"label": "Eggs", "unit": "dozen", "page": 26},
    }
    values = {item: [] for item in packages}
    with (ROOT / "sources/urban-monthly-prices.csv").open(encoding="utf-8", newline="") as source:
        rows = list(csv.DictReader(source))
    if [row["month"] for row in rows] != periods:
        raise ValueError("Expected each urban monthly observation from January 1940 to December 1959")
    for row in rows:
        for item, spec in packages.items():
            value = float(row[f'{item}_{spec["unit"]}_cents'])
            if not 0 < value < 1000:
                raise ValueError("Invalid historical monthly price")
            values[item].append(value)
    reviewed = json.loads((ROOT / "sources/historical-review.json").read_text())["urbanMonthly"]["verified"]
    return dict(reviewed=reviewed, label="Historical urban monthly prices", frequency="monthly", start=periods[0], end=periods[-1],
                count=sum(map(len, values.values())), source=archives()[0]["url"], packages=packages,
                method="Comparable prices for urban Canada, in cents per pound of butter or bread and per dozen eggs. "
                       "The Dominion Bureau of Statistics linked price changes to specifications generally used in October 1952. "
                       "Individual shops and the products they sold could differ.",
                regions={"Urban Canada": {"periods": periods, "values": values}})
