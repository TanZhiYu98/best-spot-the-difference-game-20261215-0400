import { buildPuzzle } from './difference-planner.js'
import { renderPanelPair, printScene } from './panel-cache.js'
import { hitTestDifference, panelToScene, sceneToPanel } from './hit-regions.js'
import { PANEL } from './config.js'

export function runPixelAudit(specs) {
  specs??=Array.from({length:48},(_,n)=>n<36?{setIndex:n/6|0,sceneIndex:n%6}:{tierIndex:n%6,seed:n-36})
  const results=[]
  const {w,h}=PANEL
  const pixels=canvas=>canvas.getContext('2d').getImageData(0,0,w,h).data
  for(const spec of specs){
    const puzzle=buildPuzzle(spec),{scene,diffs}=puzzle
    const {left,right}=renderPanelPair(puzzle,1)
    const a=pixels(left),b=pixels(right),again=pixels(printScene(scene,1))
    const checks=diffs.map(d=>({...d,type:(d.after?.type??scene.props.find(p=>p.id===d.propId).type),
      changedInRegion:0,total:0,minX:w,minY:h,maxX:-1,maxY:-1}))
    let changedOutside=0,deterministic=true
    for(let j=0;j<a.length;j+=4){
      let delta=0
      for(let ch=j;ch<j+4;ch++){
        if(a[ch]!==again[ch])deterministic=false
        delta=Math.max(delta,Math.abs(a[ch]-b[ch]))
      }
      if(delta<=16)continue
      const x=j/4%w,y=Math.floor(j/4/w)
      const check=checks.find(({region:r})=>x+.5>=r.x && x+.5<=r.x+r.w && y+.5>=r.y && y+.5<=r.y+r.h)
      if(!check){changedOutside++;continue}
      check.changedInRegion++
      check.total+=delta
      check.minX=Math.min(x,check.minX);check.maxX=Math.max(x,check.maxX)
      check.minY=Math.min(y,check.minY);check.maxY=Math.max(y,check.maxY)
    }
    for(const d of checks){
      d.changedBBox={x:d.minX,y:d.minY,w:d.maxX+1-d.minX,h:d.maxY+1-d.minY}
      d.meanDelta=d.total/Math.max(1,d.changedInRegion)
      d.selectable=['left','right'].every(side=>{
        const {vx,vy}=sceneToPanel(side,(d.minX+d.maxX+1)/2,(d.minY+d.maxY+1)/2)
        const pos=panelToScene(vx,vy)
        return pos && hitTestDifference(diffs,new Set(),pos.x,pos.y)===d.id
      })
    }
    results.push({id:scene.id,min:scene.tier.minAreaPx,checks,changedOutside,deterministic})
  }
  window.__auditResult=results
  return results
}
