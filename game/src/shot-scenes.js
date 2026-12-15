import { advanceHunt,tryFind } from './hunt-state.js'
import { useHint } from './hint-system.js'
import { createRandom,hashSeed } from './rng.js'
import { centre } from './hit-regions.js'
import { loadProgress,recordResult } from './campaign.js'

export function stageShot(name,app) {
  const {spec,script}=planShotScript(name)
  if(name==='sets'){
    app.progress=loadProgress(nullStorage)
    for(let i=0;i<19;i++)recordResult(app.progress,i/6|0,i%6,{stars:i%4===1?2:3,timeS:70+i})
    app.cursor=19
    app.screen='setmap'
  }else{
    app.cursor=spec.setIndex*6+spec.sceneIndex
    app.start(spec)
    script(app.hunt)
    app.toggle=app.hunt.loupe.on
    app.finish()
    if(app.result)app.result.age=1
  }
  app.paint()
  requestAnimationFrame(()=>{app.paint();window.__shotReady=true})
}
const nullStorage={getItem:()=>null}
export function planShotScript(name) {
  const [setIndex,sceneIndex]={hunt:[3,1],sets:[0,0],deep:[5,3],clear:[4,2]}[name]
  function script(h) {
    function find(number,at){
      advanceHunt(h,at-h.elapsed)
      const {cx,cy}=centre(h.diffs[number-1])
      tryFind(h,cx,cy)
    }
    if(name==='hunt'){
      ;[8,4,3,9,2,10].forEach((d,j)=>find(d,[4,9,13,86,91,96][j]))
      useHint(h,createRandom(hashSeed(h.scene.seed,'hints')))
      advanceHunt(h,.8)
      tryFind(h,244,111)
      advanceHunt(h,.2)
      h.cursor={panel:'right',x:314,y:275}
    }
    if(name==='deep'){
      ;[1,2,6,4,5,7,9,10,11].forEach((d,j)=>find(d,10+18*j))
      tryFind(h,330,327)
      advanceHunt(h,3)
      tryFind(h,248,102)
      advanceHunt(h,8)
      const {cx:x,cy:y}=centre(h.diffs[11])
      h.cursor={panel:'left',x,y}
      h.loupe={on:true,x,y}
      advanceHunt(h,2)
    }
    if(name==='clear')h.diffs.forEach((d,j)=>find(j+1,(j+1)*5))
  }
  return {spec:{setIndex,sceneIndex},script}
}
