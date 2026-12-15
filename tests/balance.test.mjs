import test from 'node:test'
import assert from 'node:assert/strict'
import {runBalanceProbe} from '../tools/balance-probe.mjs'

test('B1–B9 campaign balance and seeded generation',()=>{
  const {rows,failures}=runBalanceProbe()
  assert.equal(rows.length,36)
  assert.deepEqual(failures,[])
})
