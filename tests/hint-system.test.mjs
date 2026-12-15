import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {createHunt,advanceHunt,tryFind} from '../game/src/hunt-state.js'
import {useHint,hintCircle,chooseHintTarget} from '../game/src/hint-system.js'
import {createRandom} from '../game/src/rng.js'
import {centre} from '../game/src/hit-regions.js'

const puzzle=buildPuzzle({setIndex:4,sceneIndex:1})
const rng=createRandom(45)
test('target inside circle',()=>{
  for(let seed=0;seed<1000;seed++){
    const d=buildPuzzle({tierIndex:seed%6,seed}).diffs[0],r=d.region
    for(const level of [1,2]){
      const circle=hintCircle(d,level,createRandom(seed))
      if(level===1)assert.equal(circle.r,92)
      else assert.equal(circle.r,Math.max(44,Math.hypot(r.w,r.h)/2))
      for(const x of [r.x,r.x+r.w])for(const y of [r.y,r.y+r.h])
        assert.ok(Math.hypot(circle.cx-x,circle.cy-y)<=circle.r+1e-6)
    }
  }
})
test('cooldown refuses without side effects, level 2 on repeat, finding clears hint',()=>{
  const h=createHunt({puzzle})
  const id=chooseHintTarget(h)
  assert.equal(useHint(h,rng).targetId,id)
  advanceHunt(h,3)
  const snap=structuredClone(h)
  assert.equal(useHint(h,rng).reason,'cooldown')
  assert.deepEqual(h,snap)
  advanceHunt(h,5)
  const {circle}=useHint(h,rng)
  assert.equal(h.hints.active.level,2)
  tryFind(h,circle.cx,circle.cy)
  assert.equal(h.hints.active,null)
})
test('no charges, none left, zen free and unlimited',()=>{
  for(const mode of ['zen','expedition']){
    const h=createHunt({puzzle,mode})
    for(let i=0;i<3;i++){useHint(h,rng);advanceHunt(h,9)}
    if(mode==='zen'){
      assert.ok(useHint(h,rng).ok)
      assert.equal(h.timeLeft,Infinity)
    }else{
      assert.equal(h.timeLeft,123)
      assert.equal(useHint(h,rng).reason,'no-charges')
    }
    for(const d of h.diffs){const {cx,cy}=centre(d);tryFind(h,cx,cy)}
    assert.equal(useHint(h,rng).reason,'none-left')
  }
})
