import test from 'node:test'
import assert from 'node:assert/strict'
import {comparison, alternate} from '../web/pair.mjs'
import {readFileSync} from 'node:fs'

test('monthly comparison keeps printed precision for all 240 observations', () => {
  const region = JSON.parse(readFileSync(new URL('../web/data/edition.json',import.meta.url))).tables.urbanMonthly.regions['Urban Canada']
  const pairs = Object.fromEntries(region.periods.map((key,i) => [key, ['eggs','butter'].map(k => Math.round(10*region.values[k][i]))]))
  assert.equal(region.periods.length, 240)
  for (const key of region.periods) {
    assert.ok(pairs[alternate(key)])
    assert.notEqual(alternate(key),key)
    assert.equal(alternate(key).slice(0,4),key.slice(0,4))
  }
  assert.equal(comparison(pairs,'1950-01').answer, 'Eggs cost 21.2¢ less')
  assert.equal(comparison(pairs,'1950-11').answer, 'Eggs cost 10.8¢ more')
  assert.equal(comparison({key:[122,122]},'key').answer, 'Both cost the same')
  assert.equal(comparison({key:[null,122]},'key').answer, 'Comparison unavailable')
})
