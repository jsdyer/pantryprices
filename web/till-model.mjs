// Public round IDs and answer options remain stable across links.
// Each round starts on the first month of a run of identical published prices.
const rounds = new Map([
  ["bread", { start: "1941-01", options: [8, 24, 81] }],
  ["eggs", { start: "1943-11", options: [2, 6, 13] }],
  ["butter", { start: "1946-09", options: [3, 8, 24] }],
]);

export function tillRoute(hash, search) {
  const params = new URLSearchParams(hash.slice(1));
  const id = params.get("till");
  const query = new URLSearchParams(search);
  if (["basketSeries", "basketRegion", "from", "to", "view"].some(key => query.has(key))) return null;
  if (hash && !rounds.has(id)) return null;
  return { id: id ?? "bread", answer: params.get("view") === "answer", month: params.get("month") };
}

export function tillRound(table, id) {
  const { periods, values } = table.regions["Urban Canada"];
  const { label, unit, page } = table.packages[id];
  const prices = values[id];
  const { start, options } = rounds.get(id);
  const first = periods.indexOf(start);
  const price = prices[first];
  let change = first + 1;
  while (change < prices.length && prices[change] === price) change++;
  const count = change - first;
  if (first < 0 || !Number.isFinite(price) || !Number.isFinite(prices[change]) ||
      price === prices[first - 1] || !options.includes(count)) {
    throw Error("Check this till round against its printed table");
  }
  const ids = [...rounds.keys()];
  return {
    id, label, unit, page, options, periods, prices, first, change, count, price,
    next: prices[change], source: table.source + "#page=" + page,
    nextId: ids[(ids.indexOf(id) + 1) % ids.length],
  };
}

// x runs from the first month to the last. y starts at zero cents at the bottom.
export function priceCurve(prices) {
  const peak = Math.max(...prices);
  return prices.map((cents, index) => [
    100 * index / (prices.length - 1),
    100 - 95 * cents / peak,
  ]);
}
