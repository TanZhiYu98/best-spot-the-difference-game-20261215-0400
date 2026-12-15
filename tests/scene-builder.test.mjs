import test from 'node:test'
import assert from 'node:assert/strict'
import { buildScene,cloneScene } from '../game/src/scene-builder.js'
import { PROP_TYPES } from '../game/src/props.js'

test('36 deterministic distinct layouts, quota, bounds, ink separation and gaps',()=>{
  const signatures=new Set()
  for(let i=0;i<36;i++){
    const spec={setIndex:Math.floor(i/6),sceneIndex:i%6}
    const scene=buildScene(spec)
    assert.deepEqual(scene,buildScene(spec))
    assert.notEqual(cloneScene(scene).props[0],scene.props[0])
    assert.equal(scene.props.length,scene.tier.props)
    signatures.add(JSON.stringify(scene.props.map(p=>[p.type,Math.round(p.x),Math.round(p.y)])))
    const r=p=>PROP_TYPES[p.type].w*p.scale/2
    for(const [j,p] of scene.props.entries()){
      assert.ok(Math.min(p.x,p.y,616-p.x,520-p.y)>=r(p)+6)
      if(j)assert.notEqual(scene.props[j-1].ink,p.ink)
      for(const q of scene.props.slice(0,j))
        assert.ok(Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y))>=r(p)+r(q)+6)
    }
  }
  assert.equal(signatures.size,36)
})
