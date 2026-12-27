import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { priceCurve, tillRound, tillRoute } from "../web/till-model.mjs";

const table = JSON.parse(readFileSync(new URL("../web/data/edition.json", import.meta.url))).tables.urbanMonthly;

test("bread counts the inclusive run, then opens the first changed month", () => {
  const r = tillRound(table, "bread");
  assert.equal(r.source, table.source + "#page=52");
  assert.deepEqual(r.options, [8, 24, 81]);
  assert.equal(r.periods[r.first], "1941-01");
  assert.equal(r.periods[r.change-1], "1947-09");
  assert.equal(r.periods[r.change], "1947-10");
  assert.equal(r.count, 81);
  assert.equal(r.price, 6.7);
  assert.equal(r.next, 9.0);
});

test("each playable item has a complete, uninterrupted history and a unique answer", () => {
  for (const [id, count, page, nextId] of [["bread",81,52,"eggs"], ["eggs",2,26,"butter"], ["butter",8,23,"bread"]]) {
    const round = tillRound(table, id);
    assert.equal(round.count, count);
    assert.equal(round.page, page);
    assert.equal(round.nextId, nextId);
    assert.equal(round.options.filter(n => n === count).length, 1);
    assert.equal(round.prices.length, 240);
    assert.ok(round.prices.every(v => Number.isFinite(v) && v > 0));
    assert.deepEqual(round.periods, Array.from({length:240}, (_, i) =>
      new Date(Date.UTC(1940, i, 1)).toISOString().slice(0,7)));
  }
});

test("each chart spans all months and scales in cents from zero", () => {
  assert.deepEqual(priceCurve([0, 10, 20]), [[0,100],[50,52.5],[100,5]]);
});

test("direct links restore the till or leave legacy tools alone", () => {
  assert.deepEqual(tillRoute("", ""), {id:"bread", answer:false, month:null});
  assert.deepEqual(tillRoute("#till=eggs&view=answer&month=1952-03", ""), {id:"eggs", answer:true, month:"1952-03"});
  for (const hash of ["#receipt=x", "#till=constructor", "#basket", "#coffee", "#sources"]) {
    assert.equal(tillRoute(hash, ""), null);
  }
  for (const query of ["?from=1947-01", "?basketSeries=urbanMonthly", "?basketRegion=Ontario", "?view=international"]) {
    assert.equal(tillRoute("", query), null);
  }
});
