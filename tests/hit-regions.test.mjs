import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {panelToScene,sceneToPanel,hitTestDifference,expandHit} from '../game/src/hit-regions.js'

test('centres selectable from either panel, repeats and gap',()=>{
  assert.equal(panelToScene(640,200),null)
  for(let i=0;i<36;i++){
    const {diffs}=buildPuzzle({setIndex:i/6|0,sceneIndex:i%6})
    for(const {id,region:r} of diffs)for(const side of ['left','right']){
      const {vx,vy}=sceneToPanel(side,r.x+r.w/2,r.y+r.h/2)
      const {panel,x,y}=panelToScene(vx,vy)
      assert.equal(panel,side)
      assert.equal(hitTestDifference(diffs,new Set(),x,y),id)
      assert.equal(hitTestDifference(diffs,new Set([id]),x,y),'repeat:'+id)
    }
  }
})
test('small region expanded to 44',()=>{
  assert.deepEqual(expandHit({x:1,y:99,w:14,h:14}),{x:0,y:84,w:44,h:44})
})
