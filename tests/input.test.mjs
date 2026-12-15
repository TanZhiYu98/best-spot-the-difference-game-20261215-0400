import test from 'node:test'
import assert from 'node:assert/strict'
import {computeViewTransform,windowToView,createInput} from '../game/src/input.js'
import {panelToScene} from '../game/src/hit-regions.js'

test('letterbox mapping',()=>{
  assert.deepEqual(computeViewTransform(1600,800),{scale:1,offX:160,offY:0})
  assert.equal(computeViewTransform(640,400).scale,.5)
  const t=computeViewTransform(1920,1080)
  const {vx,vy}=windowToView(t,324*t.scale+t.offX,344*t.scale+t.offY)
  assert.equal(panelToScene(vx,vy).panel,'left')
  assert.ok(Math.abs(vx-324)<1e-6 && Math.abs(vy-344)<1e-6)
})
test('keys map to actions',()=>{
  const handlers={}
  const input=createInput({addEventListener(k,fn){handlers[k]=fn}},()=>computeViewTransform(1280,800))
  for(const key of ['h','Z','Shift','ArrowLeft',' ','Escape','1','4'])
    handlers.keydown({key,shiftKey:true,preventDefault(){}})
  handlers.keyup({key:'Shift'})
  assert.deepEqual(input.takeActions().map(a=>a.name??a.dx),['hint','loupe','loupeHold',-4,'confirm','pause','mode1','mode4','loupeRelease'])
  assert.deepEqual(input.takeActions(),[])
})
