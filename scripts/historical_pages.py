"""Build the historical basket guide, a worked example and a reusable monthly CSV."""
import calendar
import csv
from decimal import Decimal
from html import escape
import json
from urllib.parse import urlencode

from price_pair import render_pair
from province_pages import BASE, LICENCE, write_page

ITEMS = ("butter", "bread", "eggs")
PACKAGES = ("Butter, 1 lb", "Bread, 1 lb", "Eggs, 1 dozen")


def price(value):
    return "Unreported" if value is None else f"{value:.1f}¢"


def difference(a, b):
    if a is None or b is None:
        return "Unreported"
    return f"{b - a:+.1f}¢" if a != b else "0.0¢"


def total(values):
    return None if None in values else sum(values)


def calculator(home, first, second):
    query = urlencode({"basketSeries": "urbanMonthly", "from": first, "to": second})
    return home + "?" + escape(query, quote=True) + "#basket"


def table(caption, columns, body):
    headers = "".join(f'<th scope="col">{name}</th>' for name in columns)
    return (f'<div class="scroll" role="region" tabindex="0" aria-label="{caption}"><table><caption>{caption}</caption>'
            f'<thead><tr>{headers}</tr></thead><tbody>{"".join(body)}</tbody></table></div>')


def row(label, cells):
    return '<tr><th scope="row">' + label + '</th>' + ''.join(f'<td>{cell}</td>' for cell in cells) + '</tr>'


def publish_history(stage):
    data = json.loads((stage / "data/edition.json").read_text(), parse_float=Decimal)
    series = data["tables"]["urbanMonthly"]
    region = series["regions"]["Urban Canada"]
    months = {period: [region["values"][key][i] for key in ITEMS] for i, period in enumerate(region["periods"])}
    source = escape(series["source"], quote=True)
    methods = (f'<section><h2>How to read the prices</h2><p>The Dominion Bureau of Statistics published comparable urban '
               'prices by linking retail price changes to product specifications generally used in October 1952. '
               'City coverage, stores and package specifications changed over the period. The figures describe an urban '
               'Canadian average. A particular store could charge a different price.</p>'
               f'<p>Adapted from <a href="{source}#page=5">Urban Retail Food Prices, 1914–59, methodology</a>. '
               f'See the monthly columns for <a href="{source}#page=23">butter</a>, <a href="{source}#page=52">bread</a> '
               f'and <a href="{source}#page=26">eggs</a>. Values are nominal Canadian cents. Monthly transcription checked {escape(series["reviewed"])} UTC. '
               f'<a href="{LICENCE}">Statistics Canada Open Licence</a>.</p></section>')
    with (stage / "data/urban-monthly-prices.csv").open("w", encoding="utf-8", newline="") as dest:
        writer = csv.writer(dest)
        writer.writerow(["month", "butter_lb_cents", "bread_lb_cents", "eggs_dozen_cents"])
        for period, values in months.items():
            writer.writerow([period, *values])

    years = sorted({period[:4] for period in months})
    annual_rows = []
    for year in years:
        start, end = year + "-01", year + "-12"
        a, b = total(months[start]), total(months[end])
        link = f'<a href="{calculator("../", start, end)}">Compare {year}</a>'
        annual_rows.append(row(year, [price(a), price(b), difference(a, b), link]))
    coverage = table("January and December totals for the same three packages",
                     ("Year", "January", "December", "Change", "Calculator"), annual_rows)
    year_page = "history/1947-grocery-basket/"
    intro = '<p>Each total includes one pound of butter, one pound of bread and one dozen eggs. Select a year to open all twelve months and adjust the quantities. The published monthly columns begin in January 1940 and end in December 1959.</p>'
    write_page(stage, "history/", "Monthly grocery prices in Canada, 1940–1959",
               "Explore 240 months of bread, butter and egg prices for urban Canada. Compare a three-item basket across the 1940s and 1950s.",
               render_pair(months) + '<section><h2>How much did the basket cost?</h2>' + intro + coverage +
               '<p class="actions"><a href="1947-grocery-basket/">See what changed in 1947</a> · '
               '<a href="../data/urban-monthly-prices.csv" download>Download all 720 monthly prices (CSV)</a></p></section>' + methods,
               assets='<link rel="stylesheet" href="../pair.css"><script type="module" src="../pair.mjs"></script>')
    start, end = "1947-01", "1947-12"
    a, b = months[start], months[end]
    items = [row(label, [price(x), price(y), difference(x, y)]) for label, x, y in zip(PACKAGES, a, b)]
    items.append(row("Basket total", [price(total(a)), price(total(b)), difference(total(a), total(b))]))
    monthly = []
    for number in range(1, 13):
        values = months[f"1947-{number:02d}"]
        monthly.append(row(calendar.month_name[number], [*(price(x) for x in values), price(total(values))]))
    example = ('<section><h2>Which item changed most?</h2><p>Butter contributed the largest increase for these quantities. '
               'Bread stayed at 6.7¢ per pound through September and reached 9.0¢ in October. '
               'Eggs fell below their January price in spring before rising again in autumn.</p>' +
               table("Change from January to December 1947", ("Package", "January", "December", "Change"), items) +
               f'<p class="actions"><a href="{calculator("../../", start, end)}">Adjust the 1947 basket</a> · '
               '<a href="../">Compare other historical years</a></p></section><section><h2>All twelve months of 1947</h2>' +
               table("Urban Canadian comparable prices in cents", ("Month", *PACKAGES, "Basket total"), monthly) + '</section>')
    write_page(stage, year_page, "What did a Canadian grocery basket cost in 1947?",
               f"A pound each of butter and bread plus a dozen eggs totalled {price(total(a))} in January and {price(total(b))} in December at urban Canadian comparable prices.",
               example + methods)
    return [BASE + "history/", BASE + year_page]
