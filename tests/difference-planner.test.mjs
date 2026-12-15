import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {hueDistance} from '../game/src/palettes.js'
import {gapBetween} from '../game/src/hit-regions.js'

test('campaign manifests are deterministic, diverse, honest and well separated',()=>{
  for(let i=0;i<36;i++){
    const spec={setIndex:i/6|0,sceneIndex:i%6}
    const puzzle=buildPuzzle(spec),{scene,variant,diffs}=puzzle,{tier}=scene
    assert.deepEqual(puzzle,buildPuzzle(spec))
    assert.equal(diffs.length,tier.diffs)
    assert.equal(new Set(diffs.map(d=>d.propId)).size,tier.diffs)
    assert.ok(new Set(diffs.map(d=>d.kind)).size>=3)
    const quadrants=new Set()
    for(const [j,d] of diffs.entries()){
      const {x,y,w,h}=d.region
      quadrants.add(Number(x+w/2>308)+2*(y+h/2>260))
      assert.ok(x>=8 && y>=8 && x+w<=608 && y+h<=512)
      for(const other of diffs.slice(0,j))assert.ok(gapBetween(d.region,other.region)>=12)
      assert.ok(tier.kinds.includes(d.kind))
      assert.ok(diffs.filter(f=>f.kind===d.kind).length<=Math.ceil(.4*tier.diffs))
      assert.ok(d.estArea>=tier.minAreaPx && d.estArea<=tier.maxAreaFrac*320320)
      if(d.kind==='recolor'){
        const delta=hueDistance(d.before.ink,d.after.ink)
        assert.ok(delta>=tier.hueMinDeg && delta<=tier.hueMinDeg+40)
      }
    }
    assert.ok(quadrants.size>=3)
    const lookup=p=>variant.props.find(q=>q.id===p.id)
    const edited=scene.props.filter(p=>JSON.stringify(p)!==JSON.stringify(lookup(p)))
    const added=variant.props.filter(p=>!scene.props.some(q=>q.id===p.id))
    assert.equal(added.length,diffs.filter(d=>d.kind==='add').length)
    assert.deepEqual([...edited,...added].map(p=>p.id).sort(),diffs.map(d=>d.propId).sort())
  }
})
test('200 endless seeds across six tiers',()=>{
  for(let tierIndex=0;tierIndex<6;tierIndex++)for(let seed=0;seed<200;seed++)
    assert.equal(buildPuzzle({tierIndex,seed}).diffs.length,7+tierIndex)
})
