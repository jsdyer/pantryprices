import { byId as $, choices, element } from "./ui.mjs";
import { priceCurve, tillRound, tillRoute } from "./till-model.mjs";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const cents = n => n.toFixed(1) + "¢";
function date(period) {
  const [year, month] = period.split("-");
  return months[Number(month) - 1] + " " + year;
}

export function openTill(table) {
  let item, curve, index, revealed;
  const range = $("till-range");
  const items = document.querySelectorAll("#till [data-item]");
  const month = $("till-month");
  const year = $("till-year");

  function updateLink() {
    const params = new URLSearchParams({ till: item.id, view: revealed ? "answer" : "play" });
    const initial = revealed ? item.change : item.first;
    if (index !== initial) params.set("month", item.periods[index]);
    history.replaceState(history.state, "", "#" + params.toString());
  }

  function showMonth(i) {
    index = i;
    const { periods, prices, label, unit } = item;
    const [y, m] = periods[index].split("-");
    month.value = m;
    year.value = y;
    range.value = index;
    const price = cents(prices[index]);
    $("till-price").textContent = price;
    $("till-prev").disabled = index === 0;
    $("till-next").disabled = index === periods.length - 1;
    range.setAttribute("aria-valuetext", date(periods[index]) + ", " + label + " " + price + " per " + unit);
    const [x, top] = curve[index];
    $("till-cursor").style.cssText = `left:${x}%; --dot:${top}%`;
    const to = Math.max(index, 1);
    const compare = new URLSearchParams({ basketSeries: "urbanMonthly", from: periods[to-1], to: periods[to] });
    $("till-basket").href = "?" + compare + "#basket";
    $("till-basket").textContent = "Basket · " + date(periods[to-1]) + " → " + date(periods[to]);
  }

  function guess(pick) {
    revealed = true;
    const { count, change, periods, first, label, unit, price, next, id, nextId } = item;
    $("till-play").hidden = true;
    $("till-result").hidden = false;
    $("till-mark").textContent = pick == null ? "The answer" :
      pick === count ? "You got it!" : `You guessed ${pick} · It was`;
    $("till-count").textContent = count + " months";
    $("till-run").textContent = `${label} held at ${cents(price)} per ${unit} from ${date(periods[first])} to ${date(periods[change-1])}.`;
    const pct = (next / price - 1) * 100;
    $("till-rise").textContent = date(periods[change]) + " → " + cents(next);
    $("till-delta").textContent = (pct > 0 ? "+" : "−") + Math.abs(pct).toFixed(1) + "%";
    $("till-again").textContent = "Try " + table.packages[nextId].label.toLowerCase() + " →";
    $("till-copy").textContent = "Copy link";
    $("till-copy").hidden = false;
    $("till-share").hidden = true;
    $("till-share").href = "#till=" + id + "&view=answer";
    if (pick != null) {
      showMonth(change);
      updateLink();
      $("till-result").focus({preventScroll:true});
    }
  }

  function play(id, answer = false, selected = null) {
    item = tillRound(table, id);
    const { periods, prices, first, page, price, change, options, unit, label } = item;
    revealed = answer;
    curve = priceCurve(prices);
    const line = "M" + curve.map(([x,y]) => x.toFixed(3) + "," + y.toFixed(3)).join("L");
    $("till-line").setAttribute("d", line);
    $("till-fill").setAttribute("d", line + "V100H0Z");
    for (const b of items) b.setAttribute("aria-pressed", String(b.dataset.item === id));
    $("till-unit").textContent = label + " / " + unit;
    $("till-art").src = "./" + id + ".svg";
    $("till-source").href = item.source;
    $("till-source").textContent = "Original price table · PDF p. " + page;
    $("till-play").hidden = false;
    $("till-result").hidden = true;
    $("till-prompt").textContent = `How long did ${id} stay at ${cents(price)} per ${unit}?`;
    $("till-start").textContent = "From " + date(periods[first]) + " · Pick a guess";
    $("till-picks").replaceChildren(...options.map(n => {
      const b = element("button");
      b.type = "button";
      b.append(element("strong", n), "months");
      b.onclick = () => guess(n);
      return b;
    }));
    range.max = periods.length - 1;
    if (answer) guess(null);
    showMonth(periods.includes(selected) ? periods.indexOf(selected) : answer ? change : first);
  }

  function start(id) {
    play(id);
    updateLink();
  }
  for (const b of items) b.onclick = () => start(b.dataset.item);
  $("till-again").onclick = () => {
    start(item.nextId);
    $("till-picks").firstElementChild.focus({preventScroll:true});
  };
  $("till-copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("till-share").href);
      $("till-copy").textContent = "Link copied!";
    } catch {
      $("till-copy").hidden = true;
      $("till-share").hidden = false;
      $("till-share").focus();
    }
  };
  function explore(i) {
    showMonth(i);
    updateLink();
  }
  const {periods} = table.regions["Urban Canada"];
  choices("till-month", months.map((name, i) => [String(i+1).padStart(2,"0"), name]));
  choices("till-year", [...new Set(periods.map(p => p.slice(0,4)))].map(y => [y, y]));
  $("till-prev").onclick = () => explore(index - 1);
  $("till-next").onclick = () => explore(index + 1);
  month.onchange = year.onchange = () => explore(periods.indexOf(year.value + "-" + month.value));
  range.oninput = () => explore(range.valueAsNumber);

  function restore() {
    const state = tillRoute(location.hash, location.search);
    if (!state) return;
    play(state.id, state.answer, state.month);
    $("till").hidden = false;
  }
  restore();
  window.addEventListener("hashchange", restore);
}
