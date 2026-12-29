"""Exercise the published records explorer at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "pantryprices")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                page.route("**/tool-metrics.js", lambda route: route.abort())
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/pantryprices/")
                page.wait_for_function("document.querySelector('#edition').textContent.includes('UTC')")
                page.wait_for_selector("#ingredients input")
                root = page.url
                page.goto(root+'history/')
                page.set_viewport_size({"width":320,"height":700})
                assert page.inner_text('#pair-answer') == 'Eggs cost 21.2¢ less'
                page.click('#pair-flip')
                assert page.inner_text('#pair-answer') == 'Eggs cost 10.8¢ more'
                assert page.inner_text('#pair-eggs strong') == '70.9¢'
                page.select_option('#pair-year','1941')
                page.select_option('#pair-month','04')
                assert page.inner_text('#pair-answer') == 'Eggs cost 10.8¢ less'
                assert 'from=1941-04&to=1941-11' in page.get_attribute('#pair-basket','href')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.click('#pair-basket')
                page.wait_for_selector('#ingredients input')
                page.goto(root)
                page.wait_for_selector('#till-picks button:first-child')
                page.set_viewport_size({"width": 320, "height": 568})
                assert page.locator("#till-price").inner_text() == "6.7¢"
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                assert page.locator("#till-picks").evaluate("el => el.getBoundingClientRect().bottom") <= 513
                # Mimic optional hub inserts without fetching the network script.
                page.evaluate("""() => {
                    const card = document.createElement('cc-notice');
                    card.style.height = '180px';
                    document.querySelector('h1').after(card);
                    const fact = document.createElement('cc-discovery');
                    fact.style.height = '180px';
                    document.querySelector('[data-coolcode-header]').append(fact);
                }""")
                assert page.locator("#till-picks").evaluate("el => el.getBoundingClientRect().bottom") <= 513
                page.click("#till-picks button:last-child")
                assert page.url.endswith("#till=bread&view=answer")
                assert page.inner_text("#till-count") == "81 months"
                assert page.inner_text("#till-price") == "9.0¢"
                assert page.inner_text("#till-delta") == "+34.3%"
                assert page.get_attribute("#till-source", "href").endswith("#page=52")
                page.reload()
                page.wait_for_selector("#till-result")
                page.click("#till-basket")
                page.wait_for_function("document.querySelector('#first').value === '1947-09'")
                assert page.input_value("#second") == "1947-10"
                assert page.is_hidden("#till")
                page.goto(root + "#till=bread&view=play")
                page.click("#till-picks button:first-child")
                assert "guessed 8" in page.inner_text("#till-mark")
                page.click("#till-again")
                assert "Eggs" in page.inner_text("#till-unit")
                page.click("#till-picks button:first-child")
                assert page.inner_text("#till-count") == "2 months"
                page.click("#till-again")
                page.click("#till-picks button:nth-child(2)")
                assert page.inner_text("#till-count") == "8 months"
                page.select_option("#till-year", "1959")
                page.select_option("#till-month", "12")
                assert page.is_disabled("#till-next")
                page.press("#till-range", "Home")
                assert page.is_disabled("#till-prev")
                page.click("#till-next")
                assert page.input_value("#till-month") == "02"
                page.reload()
                page.wait_for_selector("#till-result")
                assert page.input_value("#till-month") == "02"
                page.set_viewport_size({"width": 1280, "height": 1000})
                page.get_by_role("link", name="See grocery basket prices by province").click()
                page.get_by_role("link", name="Ontario", exact=True).click()
                basket_row = page.locator("tfoot td")
                first_total, second_total = basket_row.nth(0).inner_text(), basket_row.nth(1).inner_text()
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.get_by_role("link", name="Adjust this Ontario basket").click()
                dates = page.evaluate("Object.fromEntries(new URLSearchParams(location.search))")
                page.wait_for_function("document.querySelector('#region').value === 'Ontario'")
                assert page.locator("#first").input_value() == dates["from"]
                assert page.locator("#second").input_value() == dates["to"]
                assert page.locator("#facts strong").nth(0).inner_text() == first_total
                assert page.locator("#facts strong").nth(1).inner_text() == second_total
                page.set_viewport_size({"width": 1280, "height": 1000})
                page.select_option("#region", "Canada")
                page.select_option("#first", "2017-09")
                assert "$9.69" in page.locator("#facts").inner_text()
                page.select_option("#second", "2026-09")
                assert "$13.99" in page.locator("#facts").inner_text()
                assert "Nova Scotia" in page.locator("#regional").inner_text()
                assert page.locator('#breakdown a[href*="priceatlas/"]').count() == 3
                page.select_option("#region", "Nova Scotia")
                assert "$14.68" in page.locator("#facts").inner_text()
                page.select_option("#region", "Yellowknife, Northwest Territories")
                assert "Unreported" in page.locator("#facts").inner_text()
                page.select_option("#frequency", "annual")
                page.select_option("#region", "Canada")
                assert page.locator('#second option[value="2025"]').count() == 1
                page.select_option("#series", "print")
                assert "133.0¢" in page.locator("#facts").inner_text()
                page.select_option("#series", "survey")
                assert page.locator("#first option").first.get_attribute("value") == "1995-01"
                page.select_option("#series", "yearbook")
                assert "$3.15" in page.locator("#facts").inner_text()
                assert "$55.04" in page.locator("#facts").inner_text()
                assert page.locator("#receipt-action a").is_visible()
                page.select_option("#second", "1985")
                assert page.locator("#receipt-action").is_hidden()
                assert "Unreported" in page.locator("#facts").inner_text()
                page.select_option("#series", "urban")
                assert "53.6¢" in page.locator("#facts").inner_text()
                page.get_by_label("Eggs (dozen)").fill("0.25")
                assert "0.25 × dozen" in page.locator("#breakdown").inner_text()
                page.get_by_label("Eggs (dozen)").fill("-1")
                assert page.locator("#csv").is_disabled()
                page.locator("#reset").click()
                page.locator('#trend button[aria-label^="1920"]').click()
                assert page.locator("#second").input_value()=="1920"
                assert "114.6¢" in page.locator("#facts").inner_text()
                assert page.locator("#breakdown a").count()==2
                with page.expect_download() as capture:
                    page.locator("#csv").click()
                download = capture.value
                assert download.suggested_filename.endswith(".csv")
                assert len(Path(download.path()).read_text().splitlines()) >= 2
                page.get_by_role("link", name="Eggs or butter? Compare 1940–1959").click()
                page.get_by_role("link", name="See what changed in 1947").click()
                assert "135.1¢" in page.locator("main").inner_text()
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.get_by_role("link", name="Adjust the 1947 basket").click()
                page.wait_for_function("document.querySelector('#series').value === 'urbanMonthly'")
                assert page.locator("#first").input_value() == "1947-01"
                assert page.locator("#second").input_value() == "1947-12"
                assert "101.4¢" in page.locator("#facts").inner_text()
                assert "135.1¢" in page.locator("#facts").inner_text()
                assert "+23.2¢" in page.locator("#breakdown tbody tr").first.inner_text()
                assert page.locator("#breakdown a").first.get_attribute("href").endswith("#page=23")
                page.get_by_label("Butter (lb)").fill("2")
                assert "+46.4¢" in page.locator("#breakdown tbody tr").first.inner_text()
                assert "202.6¢" in page.locator("#facts").inner_text()
                page.set_viewport_size({"width":1280,"height":1000})
                page.select_option("#series","scanner")
                page.select_option("#coffee-start", "2024-01")
                page.select_option("#coffee-end", "2025-01")
                page.select_option("#coffee-threshold", "-10")
                assert page.locator("#coffee-rows tr").count() == 13
                assert page.locator("#coffee-events li").count() == 3
                assert "2024-01 to 2025-01" in page.locator("#coffee-result").inner_text()
                assert page.locator("#coffee-chart path").count() == 3
                assert page.locator("#coffee-first option").count() == 10
                page.select_option("#coffee-first", "on")
                page.select_option("#coffee-second", "ab")
                assert "Ontario" in page.locator("#coffee-legend").inner_text()
                assert "Alberta" in page.locator("#coffee-events").inner_text()
                assert page.locator("#coffee-start").input_value() == "2024-01"
                assert "Ontario" in page.locator("#coffee-first-price").text_content()
                assert "Alberta" in page.locator("#coffee-second-price").text_content()
                assert page.locator(".coffee-provinces tbody tr").count() == 10
                page.locator(".coffee-provinces summary").click()
                page.locator(".coffee-provinces").get_by_role("link", name="Quebec").click()
                page.wait_for_function("document.querySelector('#coffee-first').value === 'qc'")
                assert "Quebec" in page.locator("#coffee-result").text_content()
                with page.expect_download() as coffee_capture:
                    page.get_by_role("link", name="Download all monthly coffee prices").click()
                assert "arabica_cad_per_kg" in Path(coffee_capture.value.path()).read_text()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                # Start in the Canadian calculator and exercise the return path.
                page.click("#int-tab")
                page.wait_for_selector("#int-tool")
                assert page.is_hidden("#canadian")
                assert "CAD 17.42" in page.inner_text("#int-summary")
                assert "Without eggs" in page.inner_text("#int-summary")
                assert page.locator("#int-plot path").count() == 3
                page.select_option("#int-omit","milk")
                assert "Without milk" in page.inner_text("#int-summary")
                page.select_option("#int-region","Ontario")
                page.fill("#int-q-bananas","0.75")
                page.click("#int-prev")
                assert "2024-12" in page.url
                page.click("#int-originals summary")
                # Details dispatches toggle asynchronously, after the click resolves.
                page.wait_for_selector("#int-source-table a")
                assert "APU0000702111" in page.inner_text("#int-source-table")
                assert "CZOH" in page.inner_text("#int-source-table")
                assert "GBP 0." in page.inner_text("#int-source-table")
                page.click("#int-history summary")
                page.wait_for_selector("#int-months tbody tr")
                assert page.locator("#int-months tbody tr").count() == 36
                page.set_viewport_size({"width":320,"height":900})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "international-phone.png"), full_page=True)
                with page.expect_download() as export:
                    page.click("#int-csv")
                contents = Path(export.value.path()).read_text()
                assert "Office for National Statistics" in contents
                assert "2024-12" in contents and "APU0000702111" in contents
                before = page.inner_text("#int-lines")
                page.reload()
                page.wait_for_selector("#int-tool")
                assert page.inner_text("#int-lines")==before
                assert page.input_value("#int-omit")=="milk"
                assert page.input_value("#int-region")=="Ontario"
                page.set_viewport_size({"width":1280,"height":980})
                page.select_option("#int-first","2017-01")
                assert "size 4" in page.inner_text("#int-warning")
                assert "Butter" in page.inner_text("#int-warning")
                page.click("#int-complete")
                assert page.input_value("#int-first")=="2018-04"
                page.get_by_role("button", name="Back to 1995").click()
                assert page.input_value("#int-first")=="1995-01"
                assert page.input_value("#int-source")=="survey"
                page.click("#int-jump")
                page.screenshot(path=str(screenshots / "international-desktop.png"), full_page=True)
                page.click("#int-clear")
                assert page.is_hidden("#int-results")
                page.fill("#int-q-eggs","1.5")
                assert "whole numbers" in page.inner_text("#int-warning")
                page.fill("#int-q-eggs","6")
                assert page.is_visible("#int-results")
                assert page.is_hidden("#int-experiment")
                before_region = page.input_value("#region")
                page.click("#ca-tab")
                assert page.is_visible("#basket")
                assert page.input_value("#region") == before_region
                page.click("#int-tab")
                assert page.input_value("#int-q-eggs")=="6"
                page.click('header a[href="#coffee"]')
                page.wait_for_selector("#coffee")
                assert not errors, errors
                browser.close()
            print("Browser checks passed: source records, filters, CSV download and mobile layout")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
