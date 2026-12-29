// Keys are published months. All calculations use integer tenths of a cent.
export function comparison(prices, key) {
  const [eggs, butter] = prices[key] ?? []
  const gap = eggs - butter
  const answer = !Number.isInteger(eggs) || !Number.isInteger(butter) ? 'Comparison unavailable' :
    gap === 0 ? 'Both cost the same' :
    'Eggs cost ' + (Math.abs(gap) / 10).toFixed(1) + '¢ ' + (gap > 0 ? 'more' : 'less')
  return {answer, eggs, butter}
}

export function alternate(key) {
  return key.slice(0, 5) + (key.endsWith('-11') ? '01' : '11')
}

const names = ['January','February','March','April','May','June','July','August','September','October','November','December']
const cents = value => Number.isInteger(value) ? (value / 10).toFixed(1) + '¢' : 'Unreported'

function setup(root) {
  const byId = id => root.querySelector('#pair-' + id)
  const prices = JSON.parse(root.dataset.prices)
  const year = byId('year'), month = byId('month'), flip = byId('flip')
  for (const [i, name] of names.entries()) month.add(new Option(name, String(i + 1).padStart(2, '0')))
  function show() {
    const key = year.value + '-' + month.value
    const {answer, eggs, butter} = comparison(prices, key)
    const other = alternate(key)
    byId('answer').textContent = answer
    byId('date').textContent = 'Urban Canada · ' + names[Number(month.value) - 1] + ' ' + year.value
    byId('eggs').querySelector('strong').textContent = cents(eggs)
    byId('butter').querySelector('strong').textContent = cents(butter)
    flip.textContent = 'Try ' + names[Number(other.slice(-2)) - 1] + ' →'
    const [from, to] = [key, other].sort()
    byId('basket').href = '../?' + new URLSearchParams({basketSeries:'urbanMonthly', from, to}) + '#basket'
    byId('basket').textContent = 'Basket · ' + names[Number(from.slice(-2))-1] + ' vs ' + names[Number(to.slice(-2))-1] + ' →'
    byId('basket').hidden = !(prices[from] && prices[to])
  }
  flip.onclick = () => {
    month.value = alternate(year.value + '-' + month.value).slice(-2)
    show()
  }
  year.onchange = month.onchange = show
  show()
  byId('picker').hidden = false
}
if (typeof document !== 'undefined') setup(document.getElementById('market'))
