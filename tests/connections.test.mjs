import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { prepareView } from "../web/model.mjs";
import { atlasPackage, receiptLink, readReceipt } from "../web/connections.mjs";
const data = JSON.parse(readFileSync(new URL("../web/data/edition.json", import.meta.url)));
test("open the right product in Price Atlas with regional data and comparison months", () => {
  const scanner = data.tables.scanner;
  const price = new URL(atlasPackage(scanner, "British Columbia", "eggs", ["2020-01", "2019-03"]));
  assert.equal(price.pathname, "/priceatlas/");
  assert.equal(price.hash, "#plot");
  assert.deepEqual(Object.fromEntries(price.searchParams), {
    product:"v1353834290",areas:"BC",unit:"package",from:"2019-03",through:"2020-01",month:"2019-03",
  });
  assert.equal(atlasPackage(scanner, "Yellowknife, Northwest Territories","eggs",["2017-03","2020-12"]),null);
  assert.equal(atlasPackage(scanner,"Canada","eggs",["2017","2020"]),null);
});
test("round-trip compatible complete baskets by edition, date and package", () => {
  for (const [series, region, dates] of [
    ["urban","Urban Canada",["1914","1959"]],["print","Urban Canada",["1961","1970"]],
    ["yearbook","Canada",["1935","2008"]],["survey","Canada",["2002-05","2011-02"]],
  ]) {
    const view = prepareView(data,series,region,"monthly");
    const url = new URL(receiptLink(series,view,dates,{eggs:2,butter:1}));
    assert.equal(url.search,"");
    const received = readReceipt("#receipt=1&" + url.hash.slice(1),data);
    assert.equal(received.series,series);
    assert.deepEqual(received.dates,dates);
    assert.deepEqual(Object.fromEntries(received.amounts),{eggs:2,butter:1});
    for(const eggs of [1.25,100,0]) assert.equal(receiptLink(series,view,dates,{eggs}),null);
  }
});
test("reject partial baskets, unknown products, mismatched years and repeated identifiers", () => {
  const stem="#receipt=1&s=urban&p=1947&c=1959&q=";
  for(const q of ["eggs.1,bogus.2","eggs.1,eggs.2","butter.0","milk.1","flour.1.5","bread.100"])
    assert.equal(readReceipt(stem+q,data),null);
  assert.equal(readReceipt(stem.replace("1959","1962")+"eggs.1",data),null);
});
