"""Publish self-contained province basket comparisons from the scanner edition."""
from datetime import datetime
from html import escape
import json
from urllib.parse import urlencode
import xml.etree.ElementTree as ET

from coffee import REGIONS

BASE = "https://coolcode.ca/pantryprices/"
ITEMS = ("butter", "bread", "eggs")
BASKET = "454 g of butter, a 675 g loaf of white bread and a dozen eggs"
LICENCE = "https://www.statcan.gc.ca/en/terms-conditions/open-licence"


def month_name(value):
    return datetime.strptime(value, "%Y-%m").strftime("%B %Y")


def money(cents):
    return "Unreported" if cents is None else f"${cents / 100:,.2f}"


def change(before, after):
    if before is None or after is None:
        return "Unreported"
    delta = after - before
    if delta == 0:
        return "No change"
    return ("Up " if delta > 0 else "Down ") + money(abs(delta))


def basket_at(region, month):
    if month not in region["periods"]:
        return [None] * len(ITEMS)
    index = region["periods"].index(month)
    return [region["values"][item][index] for item in ITEMS]


def total(prices):
    return None if None in prices else sum(prices)


def write_page(stage, slug, title, summary, content, *, assets=""):
    url = BASE + slug
    home = "../" * slug.count("/")
    body = f'''<!doctype html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)} · Pantry Prices</title><meta name="description" content="{escape(summary, quote=True)}">
<link rel="canonical" href="{url}"><link rel="icon" type="image/svg+xml" href="{home}mark.svg"><link rel="stylesheet" href="{home}style.css">
{assets}<script defer src="/assets/tool-metrics.js" referrerpolicy="no-referrer"></script></head>
<body><header><div class="wrap"><nav aria-label="Navigation"><a href="{home}">Pantry Prices</a>
<a href="https://coolcode.ca/">CoolCode.ca</a></nav><div class="mast"><h1>{escape(title)}</h1>
<p>{escape(summary)}</p></div></div></header><main class="wrap">{content}</main></body></html>'''
    destination = stage / slug
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "index.html").write_text(body, encoding="utf-8")


def publish_provinces(stage):
    edition = json.loads((stage / "data/edition.json").read_text())
    table = edition["tables"]["scanner"]
    current = table["end"]
    prior = f"{int(current[:4]) - 1}-{current[5:]}"
    months = (month_name(prior), month_name(current))
    national = total(basket_at(table["regions"]["Canada"], current))
    rows = []
    urls = [BASE + "provinces/"]
    source = (f'<p>Adapted from <a href="{escape(table["source"], quote=True)}">Statistics Canada table 18-10-0245-01</a>. '
              f'Source retrieved <time datetime="{escape(edition["retrieved"])}">{escape(edition["retrieved"])}</time>. '
              f'<a href="{LICENCE}">Statistics Canada Open Licence</a>.</p>')
    for name, (code, _) in sorted(REGIONS.items()):
        region = table["regions"][name]
        old, new = basket_at(region, prior), basket_at(region, current)
        old_total, new_total = total(old), total(new)
        delta = change(old_total, new_total)
        slug = name.lower().replace(" ", "-") + "/"
        title = f"Grocery basket prices in {name}"
        summary = (f"In {months[1]}, {BASKET} cost {money(new_total)} at {name} average prices."
                   if new_total is not None else
                   f"Compare published {name} prices for {BASKET} in {months[1]}. A complete total is unavailable.")
        body_rows = []
        for item, a, b in zip(ITEMS, old, new):
            product = table["packages"][item]
            body_rows.append(f'<tr><th scope="row">{escape(product["label"])} ({escape(product["unit"])})</th>'
                             f'<td>{money(a)}</td><td>{money(b)}</td><td>{change(a, b)}</td></tr>')
        query = escape(urlencode({"basketRegion": name, "from": prior, "to": current}), quote=True)
        national_note = ""
        if national is not None and new_total is not None:
            diff = new_total - national
            relation = ("the same as" if not diff else money(abs(diff)) + (" above" if diff > 0 else " below"))
            national_note = (f"<p>The {name} total was {relation} the Canadian basket average of "
                             f"{money(national)} for {months[1]}.</p>")
        content = f'''<section aria-labelledby="breakdown"><h2 id="breakdown">What changed in a year?</h2>
<div class="scroll"><table><caption>Average prices in Canadian dollars for one of each package</caption>
<thead><tr><th scope="col">Item</th><th scope="col">{months[0]}</th><th scope="col">{months[1]}</th><th scope="col">Change</th></tr></thead>
<tbody>{"".join(body_rows)}</tbody><tfoot><tr><th scope="row">Basket total</th><td>{money(old_total)}</td><td>{money(new_total)}</td><td>{delta}</td></tr></tfoot></table></div>
{national_note}<p class="actions"><a href="../../?{query}#basket">Adjust this {name} basket</a> · <a href="../">Compare all provinces</a></p></section>
<section><h2>Using these prices</h2><p>Compare your receipt with the same package sizes. Monthly averages combine transactions at participating retailers across {name}. Local stores, sales and brands can differ. A missing price leaves the basket total unreported.</p>
<p>To see how a pay raise compares with the broader cost of living, open <a href="https://coolcode.ca/wagewindow/places/{slug}">wages and inflation in {name}</a>.</p>
{source}<p><a href="../../?coffeeProvince={code}#coffee">Explore coffee prices in {name}</a></p></section>'''
        write_page(stage, "provinces/" + slug, title, summary, content)
        urls.append(BASE + "provinces/" + slug)
        rows.append(f'<tr><th scope="row"><a href="{slug}">{name}</a></th><td>{money(old_total)}</td>'
                    f'<td>{money(new_total)}</td><td>{delta}</td></tr>')
    summary = f"Compare {BASKET} across all ten provinces in {months[1]}. Open a province to see which items changed since {months[0]}."
    content = f'''<section><h2>Choose your province</h2><div class="scroll"><table>
<caption>Cost of the same three packages in Canadian dollars</caption>
<thead><tr><th scope="col">Province</th><th scope="col">{months[0]}</th><th scope="col">{months[1]}</th><th scope="col">Change</th></tr></thead>
<tbody>{"".join(rows)}</tbody></table></div><p>These provincial averages use transactions at participating grocery retailers.
The basket covers three staples. The calculator also offers other foods and separate city series for Whitehorse and Yellowknife.</p>
<p class="actions"><a href="../#basket">Build your own basket</a> · <a href="https://coolcode.ca/basketmath/unit-price.html">Compare two packages by unit price</a></p>{source}</section>'''
    write_page(stage, "provinces/", "Grocery basket prices by province", summary, content)
    return urls


def write_sitemap(stage, urls):
    xml = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for url in urls:
        ET.SubElement(ET.SubElement(xml, "url"), "loc").text = url
    ET.ElementTree(xml).write(stage / "sitemap.xml", encoding="utf-8", xml_declaration=True)
