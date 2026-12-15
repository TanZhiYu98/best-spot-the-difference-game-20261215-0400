import test from 'node:test'
import assert from 'node:assert/strict'
import { createRandom, hashSeed, randInt } from '../game/src/rng.js'

test('same seed same sequence', () => {
  const a = createRandom(13), b = createRandom(13)
  for (let i=0;i<1000;i++) assert.equal(a(),b())
})
test('hashSeed stable', () => {
  const seed = i => hashSeed('paper-twins',0,i)
  assert.equal(seed(0),seed(0))
  assert.notEqual(seed(0),seed(1))
})
test('randInt bounds', () => {
  const rng = createRandom(8)
  const values = Array.from({length:10000},()=>randInt(rng,3,9))
  assert.equal(Math.min(...values),3)
  assert.equal(Math.max(...values),9)
})
