# Pantry Prices

Price the same grocery basket at two dates using Canadian retail prices. Select a series, geography, period and package quantities. The current scanner table also compares that basket across available geographies. [Open Pantry Prices](https://coolcode.ca/pantryprices/)

<!-- coolcode:guide -->
Open a province basket page to compare the same three packages with the previous year, then adjust the basket in the calculator. The historical calculator also prices one pound each of butter and bread plus a dozen eggs in any two months from January 1940 through December 1959. The 1947 basket rose from 101.4¢ in January to 135.1¢ in December, with butter accounting for 23.2¢ of the 33.7¢ increase. Choose a province to compare its prices, or select an earlier price series to explore the published urban and national records back to 1914. In Commodity to shelf, choose any two of the ten provinces and a base month to see when Arabica and each province’s 340 g retail coffee price first rose or fell by the same percentage.
<!-- /coolcode:guide -->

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

Public GitHub repositories can have scheduled workflows disabled after 60 days of inactivity. A separate weekly [schedule guard](.github/workflows/schedule-guard.yml) calls GitHub's enable-workflow API for an explicit list of refresh workflows and itself. It can restore workflows disabled for inactivity, preserves manually disabled workflows, and runs independently of collection failures.

The separate schedule guard remains a mitigation, not a scheduling guarantee. The independent [CoolCode refresh watchdog](https://github.com/jsdyer/jsdyer.github.io/blob/main/services/refresh-watchdog/README.md) is maintained in GitHub and uses the generated workflow and freshness registry; do not maintain another target list here. Using it requires installation on a Linux server and GitHub credentials with access to this repository. A generated target does not prove that a private server has adopted it; verify the installed service's report. The guard does not collect data, create dummy commits or change source/check timestamps. Successful collection and published data freshness still need monitoring.
<!-- /schedule-reliability -->
