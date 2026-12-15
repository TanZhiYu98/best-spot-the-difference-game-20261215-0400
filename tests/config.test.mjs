import test from 'node:test'
import assert from 'node:assert/strict'
import { SET_TIERS as tiers, SCENES_PER_SET } from '../game/src/config.js'

test('campaign totals', () => {
  assert.equal(tiers.length,6)
  assert.equal(tiers.reduce((n,t)=>n+t.diffs*SCENES_PER_SET,0),342)
})
test('tiers monotone', () => {
  for (const [i,a] of tiers.slice(0,-1).entries()) {
    const b = tiers[i+1]
    assert.ok(a.props<b.props && a.diffs<b.diffs && a.timeLimitS/a.diffs>b.timeLimitS/b.diffs)
    for (const k of ['hueMinDeg','minAreaPx','maxAreaFrac']) assert.ok(a[k]>b[k])
  }
})
