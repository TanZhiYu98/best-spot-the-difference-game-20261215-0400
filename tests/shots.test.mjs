import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {planShotScript} from '../game/src/shot-scenes.js'
import {createHunt,remainingCount,huntOutcome,scoreHunt} from '../game/src/hunt-state.js'
import {buildPuzzle} from '../game/src/difference-planner.js'

function stage(name){
  const {spec,script}=planShotScript(name)
  const hunt=createHunt({puzzle:buildPuzzle(spec)})
  script(hunt)
  return hunt
}
test('cover mid-hunt',()=>{
  const h=stage('hunt')
  assert.equal(remainingCount(h),4)
  assert.equal(h.found.length,6)
  assert.equal(h.misses.length,1)
  assert.equal(h.hints.active.level,1)
  assert.ok(h.combo.count>=3)
  assert.ok(h.timeLeft/h.timeLimit>=.3 && h.timeLeft/h.timeLimit<=.4)
})
test('deep and clear',()=>{
  const h=stage('deep')
  assert.equal(remainingCount(h),3)
  assert.ok(h.loupe.on && h.timeLeft<=15)
  assert.equal(h.misses.length,2)
  const win=stage('clear')
  assert.equal(huntOutcome(win),'cleared')
  assert.equal(scoreHunt(win).stars,3)
})
test('four shots in sheet order',()=>{
  const names=JSON.parse(readFileSync('shots.json')).map(s=>s.name)
  assert.equal(names.length,4)
  assert.equal(names.sort()[0],'1-hunt.jpg')
})
