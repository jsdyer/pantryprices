# Pantry Prices

Price the same grocery basket at two dates using Canadian retail prices. Select a series, geography, period and package quantities. The current scanner table also compares that basket across available geographies. [Open Pantry Prices](https://coolcode.ca/pantryprices/)

<!-- coolcode:guide -->
Guess how many months bread stayed at 6.7¢ a pound. Pick eggs or butter for another round, drag along the chart to ring up a month from 1940 to 1959, or open the basket to compare adjacent months. In Canada, US & UK, try Breakfast and see what happens to each percentage change when you leave out eggs. Back to 1995 switches to the earlier national survey. Select a month on the chart to check each package price and source. Commodity to shelf compares the Arabica benchmark with two provinces.
Open a 1935 Year Book basket as a printable receipt in Yesterday’s Groceries. For monthly scanner prices, open a package’s price history in Price Atlas for the selected area and months.
<!-- /coolcode:guide -->

### Try the grocery till

[Play the bread round](https://coolcode.ca/pantryprices/#till=bread&view=play) or [open its answer](https://coolcode.ca/pantryprices/#till=bread&view=answer). The chart uses all 240 monthly urban Canadian averages for the selected item, in Canadian cents per pound of bread or butter or per dozen eggs. Each chart starts at zero and scales to that item's peak. These are historical prices without an inflation adjustment.

The till counts consecutive months with the same published price, including the starting month. The answer jumps to the first different price and shows its percentage change from the previous month. Bread averaged 6.7¢ per pound from January 1941 through September 1947, then 9.0¢ in October. See [the original price table on PDF page 52](https://publications.gc.ca/collections/collection_2017/statcan/CS62-514-1960-eng.pdf#page=52). A steady average at the printed precision does not mean that every shop charged the same price.

The basket link compares the selected and previous months for all three items. January 1940 pairs with February. The URL fragment stores only the product, view and optional month. Guesses stay in the browser. Copy link shares the answer at the month the price changed. Existing comparison and receipt links go straight to their usual tools.

### Follow a basket or a package

The historical receipt link appears for complete, shared packages with 1–99 whole units per product. Both dates and the quantities travel in the URL fragment. Monthly survey prices match by Statistics Canada vector. The two annual urban tables share the Corner grocer collection, while the ten matched Year Book packages use their own identifiers. A receipt arriving from Yesterday’s Groceries must fit one complete table. A mismatched link displays a warning and the starting basket.

A monthly scanner package with prices at both endpoints links to Price Atlas. Its product key is the national vector for that exact package. The area identifies the corresponding regional series. The URL supplies the public identifier, geography and months only. If the comparison runs backwards the chart opens in calendar order with the second month selected.

Keep the package keys and area names in `web/connections.mjs` aligned with both destination tools. Run `node --test tests/connections.test.mjs` after a change.

## What the prices cover

| Source | Coverage | Geography and unit |
| --- | --- | --- |
| *Urban Retail Food Prices, 1914–59* | Annual, 1914–1959 and monthly, 1940–1959 | Five annual urban Canadian price series and three monthly series in cents per pound or dozen. The publisher standardized comparable prices to specifications generally used in October 1952. [Original publication](https://publications.gc.ca/site/eng/9.843684/publication.html) |
| *Prices and Price Indexes*, Table 10 | Annual, 1960–1970 | Five urban Canadian averages in cents per pound or dozen from the printed annual columns. The 1957 methodology describes the urban sample of 33 cities. Each result links to its issue and physical PDF page. [Publication catalogue](https://publications.gc.ca/site/eng/9.822624/publication.html) · [Method, PDF p. 7](https://publications.gc.ca/collections/collection_2016/statcan/62-002/CS62-002-35-10-eng.pdf#page=7) |
| *Canada Year Book 2011*, Table 25.b and accompanying text | Matched basket in 1935 and 2008. Selected egg and milk benchmarks in 1960 and 1985 | Ten published package sizes cost $3.15 in 1935 and $55.04 in 2008. For 1985 the source reports eggs at $1.37 per dozen and partly skimmed milk at $0.98 per litre. Quart milk and partly skimmed milk appear as separate products. [Year Book source](https://www150.statcan.gc.ca/n1/pub/11-402-x/2011000/chap/prices-prix/prices-prix02-eng.htm) |
| Monthly retail price survey, 18-10-0002-01 | January 1995–February 2022 | Twelve groceries using national, population-weighted average prices from the CPI price collection, in Canadian dollars per specified package. The sample changed in May 2018. [Survey table](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000201) |
| Monthly scanner prices, 18-10-0245-01 | From January 2017; September 2026 in this edition | Twelve groceries for Canada and all ten provinces. Available Whitehorse and Yellowknife prices begin in September 2025 and some products are withheld or absent. Prices come from participating retailers’ transactions, in dollars per displayed package or kilogram. More retailers entered in January 2024. [Scanner table](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501) · [Method](https://www150.statcan.gc.ca/n1/pub/62f0014m/62f0014m2022007-eng.htm) |

Between 1971 and 1994, only those two 1985 Year Book observations are included. Statistics Canada advises that the two monthly tables use different methods. Select one source per comparison. The overlap from January 2017 to February 2022 lets readers inspect both sets separately. Product specifications, outlets and brands can differ over time. The nominal basket totals describe what the published average prices imply for the chosen quantities. The CPI measures inflation.

## Comparing a basket

The [province directory](https://coolcode.ca/pantryprices/provinces/) is rebuilt offline from the scanner edition after each successful refresh. Each province compares one 454 g butter, one 675 g white bread and one dozen eggs in the latest table month and the same month a year earlier. An unavailable price leaves its basket total unreported. The comparison link opens that province and those two dates in the calculator. Whitehorse and Yellowknife remain separate city series in the calculator.

The annual historical views use printed annual averages. For example, one pound of butter and five pounds of flour cost 53.6¢ in 1914 and 46.0¢ in 1935. The postwar items are first-grade creamery butter, white wrapped sliced bread, white all-purpose flour, fresh Grade A large eggs and granulated sugar. The monthly tables include 12 staples with the package sizes printed beside the quantity controls. A quantity of 0.25 means one quarter of the specified package.

Switch a monthly series to **Complete calendar year** for the unweighted mean of its 12 monthly prices. Incomplete calendar years do not appear. If an ingredient lacks even one price, its annual value and any basket using that ingredient are unreported. The same rule applies to monthly or regional basket totals when a selected item is missing. Individual ingredient prices stay visible in the breakdown. Downloads include the source, region, period, product, package, quantity, unit price, extended cost, statistical vector where available, and method.

## Historical monthly groceries

The [historical directory](https://coolcode.ca/pantryprices/history/) compares January and December basket costs for each of twenty years. Open a year to change either month or any of the three package quantities. The [1947 comparison](https://coolcode.ca/pantryprices/history/1947-grocery-basket/) includes all twelve months, the January and December totals, and each item’s contribution. The calculator now shows each selected item’s change in extended cost across every supported price series. A missing item price leaves its change and the complete basket change unreported.

The Dominion Bureau of Statistics published monthly comparable prices for urban Canada, using cents per pound for butter and bread and cents per dozen eggs. Coverage and store samples changed over time. The [720-value CSV](https://coolcode.ca/pantryprices/data/urban-monthly-prices.csv) reproduces the monthly price columns on physical PDF pages 23, 26 and 52. The transcription is checked against a pinned digest; all 60 item-years were checked against the separately published annual series. Selecting Complete calendar year computes the mean of twelve monthly figures, which can differ slightly from the printed annual price after rounding. The archive’s review date and modern table retrieval dates are recorded separately.

## Commodity to shelf

The [coffee comparison](https://coolcode.ca/pantryprices/#coffee) starts in January 2017 and ends at the latest month covered by the benchmark, exchange rate and provincial retail table. The World Bank Pink Sheet’s **Coffee, Arabica** series represents the International Coffee Organization’s other mild Arabicas benchmark. Each month’s nominal US$/kg is multiplied by the Bank of Canada’s FXMUSDCAD monthly average (Canadian dollars per US dollar). This is a conversion of two monthly averages. Statistics Canada’s *Roasted or ground coffee, 340 grams* provides a separate retail price series for each of the ten provinces. The snapshot lists each province’s Statistics Canada vector. British Columbia and Nova Scotia remain the opening comparison. This product can contain a blend of beans. [World Bank workbook index](https://www.worldbank.org/en/research/commodity-markets) · [Bank of Canada](https://www.bankofcanada.ca/rates/exchange/monthly-exchange-rates/) · [Statistics Canada table](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501)

The Pink Sheet workbook credits Bloomberg Finance L.P., Complete Coffee Coverage, the International Coffee Organization, Thomson Reuters Datastream and the World Bank for the Arabica series. The Bank of Canada identifies LSEG as the underlying source of its indicative rates. CoolCode converts the benchmark currency and computes percentage changes. Each source retains its terms. [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) · [Bank of Canada terms and exchange-rate disclosures](https://www.bankofcanada.ca/terms/) · [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

The chart computes 100 × (current price / selected base price − 1) independently for each series. All three observations must exist in the base month. Select a positive or negative threshold to see the first published month each price crossed it, and the lead or lag in calendar months for each province. A missing observation creates a gap. A threshold could have been crossed during that gap. Retail product mix, roasting, retailer coverage and other costs can affect price changes. The difference cannot identify a retailer’s markup or establish that one price caused another to change.

The [full monthly CSV](https://coolcode.ca/pantryprices/data/coffee.csv) contains the original benchmark, exchange rate, converted benchmark and retail prices for each province. The original BC and NS columns retain their names and positions. Empty cells are unreported. The [snapshot](https://coolcode.ca/pantryprices/data/coffee.json) also records the download date, latest period by source, source URLs and file hashes. The build generates the CSV, provincial shelf-price table and Dataset structured data from that snapshot. Links in the table open the selected province in the chart, for example [Ontario](https://coolcode.ca/pantryprices/?coffeeProvince=on#coffee). An unavailable price stays blank and leaves a gap for that province. The collector reads only the published province vectors listed in `REGIONS` in `scripts/coffee.py`. New series must match the product, package and unit before a refresh can publish them.

## International baskets

[Compare the breakfast basket](https://coolcode.ca/pantryprices/?view=international) or [start in 1995](https://coolcode.ca/pantryprices/?view=international&try=staples). The international tab uses 361 calendar months from January 1995 to January 2025. These UK retail series end in January 2025. This closed historical comparison has no rolling international price refresh.

- Statistics Canada [18-10-0002-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000201) and [18-10-0245-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810024501) supply the Canadian figures from the existing twice-monthly edition. The national survey spans January 1995 to February 2022, with limited milk coverage. The scanner series starts in January 2017 and includes all ten provinces. Whitehorse and Yellowknife entered after the selected UK series ended. The calculator keeps the two Canadian studies separate. Adapted from Statistics Canada, reference periods shown. This does not constitute an endorsement by Statistics Canada of this product.
- The [US Bureau of Labor Statistics](https://www.bls.gov/cpi/factsheets/average-prices.htm) publishes unadjusted US city average prices in nominal dollars. The collector checks [series definitions](https://download.bls.gov/pub/time.series/ap/ap.series) and reads the [monthly food file](https://download.bls.gov/pub/time.series/ap/ap.data.3.Food) directly. The US milk series begins in July 1995 and stick butter starts in April 2018. Missing months stay blank.
- The [UK Office for National Statistics MM23 dataset](https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/consumerpriceindices) provides retail average prices in pence. For eggs, CZNU (size 4) ends in January 2022 and J428 (broader dozen) starts in February 2022. A warning and a chart break identify that definition change. Source: Office for National Statistics licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

We multiply each package price by requested quantity divided by published package quantity. One US pound equals 453.59237 grams, one US gallon equals 3.785411784 litres and one imperial pint equals 0.56826125 litres. Canadian cents and UK pence are divided by 100. Totals use unrounded costs. The chart shows each market’s change since its own starting month. The omission control recalculates both endpoints without one item. One missing selected price removes the local total. A missing base prevents a percentage change. Package estimates allow fractions. Products differ in grade, fat content, preparation, brands and retail coverage. No exchange rates enter this chart. It cannot establish country affordability, supermarket markups or general inflation.

Open original series for source products, codes and prices in the selected month. The CSV retains every selected item and month, including empty prices, source links, native currencies and attribution. Only public comparison settings and quantities appear in the shared URL. All basket calculations run in the browser.

### Updating the international edition

The mappings, package sizes and review period are in `scripts/international.py`. Rebuild from publishers with `python3 scripts/international.py`, or save the three files listed in `web/data/international.json` as `bls-series`, `bls-food` and `mm23.csv` and pass `--source-dir PATH`. The script stores retrieval date and SHA-256 digests, checks labels and coverage and replaces the file only after validation. Later releases can revise historical prices. Review any changes to values, gaps and definitions before committing. Keep the 2025 boundary unless a comparable series is verified. The separate scheduled Canadian and coffee refresh does not touch the international file.

## Refresh and verification

On the 2nd and 23rd of each month, the refresh collects the current Pink Sheet and exchange rates, downloads the two official CSV ZIP files, validates the expected dimensions, units, periods and product definitions, and checks the archived transcriptions and source manifest against their reviewed SHA-256 hashes. The checked-in browser edition records each modern source archive hash, source vector, monthly observation and retrieval date. The print transcriptions, publisher PDF hashes and dated historical review are in [sources](sources/). The historical verification date changes only after a reviewed update. Run `python3 scripts/refresh.py --verify-archives` to download and compare the eight original PDFs again. A failed source check leaves the previous combined edition available.

```sh
python3 -m pip install -r scripts/requirements.txt
python3 scripts/refresh.py
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
```

The offline build uses the checked-in edition. Quantities and comparisons stay in the browser. GitHub Pages runs the interaction and mobile checks before deployment.

Adapted from Statistics Canada, *Urban Retail Food Prices*, *Prices and Price Indexes* and tables 18-10-0002-01 and 18-10-0245-01, reference periods shown above. This does not constitute an endorsement by Statistics Canada of this product. [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence)

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [refresh.yml](.github/workflows/refresh.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/pantryprices/actions) with the [published freshness data](https://coolcode.ca/pantryprices/data/edition.json).
<!-- /schedule-reliability -->
