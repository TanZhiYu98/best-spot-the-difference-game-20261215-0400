import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {paintScene} from '../game/src/scene-painter.js'
import {paintFoundMarker} from '../game/src/marker-painter.js'
import {paintTimerBar,paintRemaining,paintActionBar} from '../game/src/hud-painter.js'
import {createHunt} from '../game/src/hunt-state.js'

function recorder(){
  return new Proxy({calls:[],measureText:()=>({width:35})},{get(o,k){
    if(k in o)return o[k]
    return (...args)=>{o.calls.push([k,...args,o.fillStyle]);return {addColorStop(){}}}
  }})
}
const puzzle=buildPuzzle({setIndex:3,sceneIndex:1})
test('paintScene translates in z order and both prints have identical grain',()=>{
  const a=recorder(),b=recorder()
  paintScene(a,puzzle.scene);paintScene(b,puzzle.variant)
  assert.deepEqual(a.calls.filter(x=>x[0]==='translate').map(x=>x.slice(1,3)),puzzle.scene.props.map(p=>[p.x,p.y]))
  const grain=c=>c.calls.filter(x=>x[0]==='fillRect').slice(-2400)
  assert.equal(grain(a).length,2400)
  assert.deepEqual(grain(a),grain(b))
})
test('ring minimum, timer warning, pips, cooldown reason',()=>{
  const c=recorder()
  paintFoundMarker(c,{region:{x:5,y:5,w:4,h:4}},1,1)
  assert.ok(c.calls.find(x=>x[0]==='arc')[3]>=22)
  paintTimerBar(c,.08,14,true)
  assert.ok(c.calls.some(x=>x.at(-1)==='#FF6B5A'))
  c.calls=[]
  paintRemaining(c,4,10)
  assert.equal(c.calls.filter(x=>x[0]==='arc').length,10)
  const h=createHunt({puzzle})
  h.hints.cooldown=5
  paintActionBar(c,h)
  assert.ok(c.calls.some(x=>String(x[1]).includes('cooldown 5s')))
})
