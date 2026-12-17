// Price Atlas uses the national StatCan vector for its product key in every area.
const areas = new Map([
  ["Canada", "CA"], ["British Columbia", "BC"], ["Alberta", "AB"],
  ["Saskatchewan", "SK"], ["Manitoba", "MB"], ["Ontario", "ON"],
  ["Quebec", "QC"], ["New Brunswick", "NB"], ["Nova Scotia", "NS"],
  ["Prince Edward Island", "PE"], ["Newfoundland and Labrador", "NL"],
  ["Whitehorse, Yukon", "YT"], ["Yellowknife, Northwest Territories", "NT"],
]);
export function atlasPackage(scanner, region, key, dates) {
  const area = areas.get(region), geo = scanner.regions[region];
  const product = scanner.regions.Canada.vectors[key];
  if (!area || !product || !geo?.vectors[key] ||
      !dates.every(date => geo.periods.includes(date) && geo.values[key]?.[geo.periods.indexOf(date)] != null))
    return null;
  const [from, through] = [...dates].sort();
  return "https://coolcode.ca/priceatlas/?" + new URLSearchParams({
    product, areas: area, unit: "package", from, through, month: dates[1],
  }) + "#plot";
}

function packageKey(series, item, key) {
  // Historical collections have distinct package definitions, even for milk.
  if (series === "survey") return item.vector;
  if (["urban", "print"].includes(series) && ["bread","eggs","flour","butter","sugar"].includes(key)) return key;
  if (series === "yearbook" && ["bacon","steak","flour","sugar","coffee","onions","potatoes","milk","eggs","butter"].includes(key)) return key;
  return null;
}

export function receiptLink(series, view, dates, quantities) {
  if (!["urban","print","yearbook","survey"].includes(series) ||
      (series === "survey" && !dates.every(d => d.length === 7)) ||
      (series === "yearbook" && !dates.every(d => ["1935","2008"].includes(d)))) return null;
  const entries = [];
  for (const [key, count] of Object.entries(quantities)) {
    if (count === 0) continue;
    const item = view.items[key];
    if (!item || !Number.isInteger(count) || count < 1 || count > 99 ||
        !dates.every(date => item.prices[date] != null)) return null;
    const id = packageKey(series, item, key);
    if (!id) return null;
    entries.push(id + "." + count);
  }
  if (!entries.length) return null;
  return "https://coolcode.ca/yesterdaysgroceries/#" + new URLSearchParams({
    via: "pantryprices", s: series === "print" ? "urban" : series, p: dates[0], c: dates[1], q: entries.join(","),
  });
}

export function readReceipt(hash, data) {
  const params = new URLSearchParams(hash.slice(1));
  if (params.get("receipt") !== "1") return null;
  const shelf = params.get("s"), dates = [params.get("p"), params.get("c")];
  let series = shelf;
  if (!["urban","yearbook","survey"].includes(shelf)) return null;
  if (shelf === "urban" && dates.every(d => d >= "1960")) series = "print";
  const source = data.tables[series];
  const items = source?.packages ?? data.items;
  const geo = source && Object.values(source.regions)[0];
  const periods = geo?.periods ?? data.years.map(String);
  if (!dates.every(date => periods.includes(date))) return null;
  const amounts = new Map();
  for (const entry of (params.get("q") || "").split(",")) {
    const match = /^([a-z0-9]+)\.([1-9]\d?)$/.exec(entry);
    if (!match) return null;
    const key = Object.keys(items).find(k =>
      packageKey(series, {vector: geo?.vectors?.[k]}, k) === match[1]);
    if (!key || amounts.has(key) || !dates.every(date =>
      (geo ? geo.values[key]?.[periods.indexOf(date)] : items[key].prices[date]) != null)) return null;
    amounts.set(key, Number(match[2]));
  }
  return {series, dates, amounts};
}
