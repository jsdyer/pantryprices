"""First view of the existing Canadian urban price table, in tenths of a cent."""
from decimal import Decimal
import json
from html import escape

START = "1950-01"
ALTERNATE = "1950-11"


def tenths(value):
    if value is None:
        return None
    units = Decimal(str(value)) * 10
    if not units.is_finite() or units < 0 or units != units.to_integral_value():
        raise ValueError("Check Canadian prices against the published precision")
    return int(units)


def render_pair(months):
    pairs = {date: [tenths(eggs), tenths(butter)] for date, (butter, _, eggs) in months.items()}
    eggs, butter = pairs[START]
    if eggs >= butter or pairs[ALTERNATE][0] <= pairs[ALTERNATE][1]:
        raise ValueError("Review the 1950 grocery example against the monthly price table")
    years = sorted({date[:4] for date in pairs})
    options = ''.join(f'<option{" selected" if year == START[:4] else ""}>{int(year)}</option>' for year in years)

    def ticket(key, label, amount):
        return f'''<div class="ticket" id="pair-{key}">
          <img alt="" width="106" height="75" src="../{key}.svg">
          <b>{label}</b><strong>{amount/10:.1f}¢</strong></div>'''

    return f'''<section id="market" aria-label="Eggs and butter in urban Canada"
 data-prices="{escape(json.dumps(pairs, separators=(',', ':')))}">
  <div class="price-result" aria-live="polite" aria-atomic="true">
    <p id="pair-date">Urban Canada · January 1950</p>
    <h2 id="pair-answer">Eggs cost {(butter-eggs)/10:.1f}¢ less</h2>
    <div class="tickets">{ticket('eggs','Dozen eggs',eggs)}{ticket('butter','1 lb butter',butter)}</div>
  </div>
  <div class="pair-actions">
    <div id="pair-picker" hidden>
      <button id="pair-flip" type="button" data-coolcode-action>Try November →</button>
      <div class="pair-fields">
        <label>Month<select id="pair-month"></select></label>
        <label>Year<select id="pair-year">{options}</select></label>
      </div>
    </div>
    <p>Average prices in Canadian cents, before adjusting for inflation.</p>
    <a id="pair-basket" href="../?basketSeries=urbanMonthly&amp;from={START}&amp;to={ALTERNATE}#basket">Compare the full basket →</a>
  </div>
</section>'''
