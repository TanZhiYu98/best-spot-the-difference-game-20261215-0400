import test from 'node:test'
import assert from 'node:assert/strict'
import {createHunt,tryFind,advanceHunt,huntOutcome,remainingCount,scoreHunt} from '../game/src/hunt-state.js'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {centre} from '../game/src/hit-regions.js'

const puzzle=buildPuzzle({setIndex:0,sceneIndex:0})
const hunt=(mode='expedition')=>createHunt({mode,puzzle})
function find(h,i){
  const {cx,cy}=centre(h.diffs[i])
  return tryFind(h,cx,cy).result
}
test('find all, repeat free, no actions after outcome',()=>{
  const h=hunt()
  assert.equal(find(h,0),'found')
  assert.equal(find(h,0),'repeat')
  assert.equal(h.score,100)
  assert.equal(h.timeLeft,150)
  for(let j=1;j<7;j++)find(h,j)
  assert.equal(remainingCount(h),0)
  assert.equal(huntOutcome(h),'cleared')
  assert.equal(find(h,1),'over')
})
test('miss costs 5 s and 25, spam lockout',()=>{
  const h=hunt()
  find(h,0)
  tryFind(h,1,1)
  assert.equal(h.score,75)
  assert.equal(h.timeLeft,145)
  for(let j=0;j<2;j++){advanceHunt(h,.5);tryFind(h,1,1)}
  advanceHunt(h,.2)
  assert.equal(find(h,1),'locked')
  advanceHunt(h,1.4)
  assert.equal(find(h,1),'found')
})
test('combo',()=>{
  const h=hunt()
  for(const [j,dt] of [0,3,2,7].entries()){
    advanceHunt(h,dt);find(h,j)
    assert.equal(h.score,[100,300,600,700][j])
  }
})
test('loupe drains 1.5×, zen unlimited, time attack adds 4 s, timeout stops actions',()=>{
  const h=hunt('timeAttack')
  find(h,1);assert.equal(h.timeLeft,94)
  h.loupe.on=true;advanceHunt(h,10);assert.equal(h.timeLeft,79)
  advanceHunt(h,90);assert.equal(huntOutcome(h),'timeUp')
  assert.equal(find(h,0),'over');assert.equal(scoreHunt(h).stars,0)
  const z=hunt('zen')
  advanceHunt(z,1e6);tryFind(z,1,1);assert.equal(z.timeLeft,Infinity)
})
test('stars thresholds',()=>{
  for(const [left,misses,hints,stars] of [[60,2,0,3],[59,0,0,2],[90,3,0,2],[90,1,2,1],[22.5,0,1,2],[22,0,0,1]]){
    const h=hunt()
    h.misses.length=misses;h.hints.used=hints;h.timeLeft=left
    h.diffs.forEach((_,i)=>find(h,i))
    assert.equal(scoreHunt(h).stars,stars)
    assert.equal(scoreHunt(h).timeBonus,10*Math.floor(left))
  }
})
