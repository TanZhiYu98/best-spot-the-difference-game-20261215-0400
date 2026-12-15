import {pathToFileURL} from 'node:url'
import {SET_TIERS} from '../game/src/config.js'
import {buildPuzzle} from '../game/src/difference-planner.js'
import {centre,gapBetween} from '../game/src/hit-regions.js'
import {hueDistance} from '../game/src/palettes.js'

const weight={remove:1,add:1,scale:1.1,recolor:1.2,mirror:1.4,count:1.5,pattern:1.3,shift:1.6,variant:1.6}
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length
export function runBalanceProbe(){
  const rows=[],failures=[],summary=[],layouts=new Set()
  function check(ok,msg){if(!ok)failures.push(msg)}
  for(const [setIndex,t] of SET_TIERS.entries()){
    const set=[],totals={}
    for(let sceneIndex=0;sceneIndex<6;sceneIndex++){
      const {scene,diffs}=buildPuzzle({setIndex,sceneIndex})
      const {id,props}=scene,kinds={},quadrants=new Set()
      layouts.add(JSON.stringify(props.map(p=>[p.type,p.x,p.y])))
      check(diffs.length===t.diffs,'B1 '+id)
      let difficulty=0
      for(const [j,d] of diffs.entries()){
        const {kind,estArea,region:r}=d,{cx,cy}=centre(d)
        kinds[kind]=(kinds[kind]||0)+1
        totals[kind]=(totals[kind]||0)+1
        quadrants.add(Number(cx>308)+2*Number(cy>260))
        check(r.x>=8 && r.y>=8 && r.x+r.w<=608 && r.y+r.h<=512 &&
          diffs.slice(0,j).every(o=>gapBetween(r,o.region)>=12),'B3 '+id+' '+d.id)
        check(estArea>=t.minAreaPx && estArea<=t.maxAreaFrac*320320,'B5 '+id)
        if(kind==='recolor'){
          const hue=hueDistance(d.before.ink,d.after.ink)
          check(hue>=t.hueMinDeg && hue<=t.hueMinDeg+40,'B6 '+id)
        }
        difficulty+=weight[kind]*100/Math.sqrt(estArea)*Math.sqrt(props.length/18)
      }
      check(Object.keys(kinds).length>=3 && Math.max(...Object.values(kinds))<=Math.ceil(.4*t.diffs),'B2 '+id)
      check(quadrants.size>=3,'B4 '+id)
      const row={id,diffs:diffs.length,kinds,difficulty,pressure:difficulty/t.timeLimitS,
        area:mean(diffs.map(d=>d.estArea)),types:new Set(props.map(p=>p.type)).size}
      rows.push(row)
      set.push(row)
    }
    const difficulty=mean(set.map(r=>r.difficulty)),pressure=difficulty/t.timeLimitS
    const cv=Math.sqrt(mean(set.map(r=>(r.difficulty-difficulty)**2)))/difficulty
    const prior=summary.at(-1)
    check(cv<=.25 && (!prior || prior.difficulty<difficulty && prior.pressure<pressure),'B7 '+t.id)
    check(mean(set.map(r=>r.types))>=5,'B9 '+t.id)
    summary.push({id:t.id,diffs:t.diffs,difficulty,pressure,cv,area:mean(set.map(r=>r.area)),
      seconds:t.timeLimitS/t.diffs,hist:Object.keys(weight).map(k=>totals[k]||0).join('/')})
    for(let seed=0;seed<200;seed++){
      const run=()=>JSON.stringify(buildPuzzle({tierIndex:setIndex,seed}))
      try{check(run()===run(),'B8 '+t.id+' '+seed)}
      catch(e){failures.push('B8 '+seed+' '+e.message)}
    }
  }
  check(layouts.size===36,'B9 repeated layout')
  check(rows.reduce((sum,r)=>sum+r.diffs,0)===342,'B1 total')
  return {rows,failures,summary}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {summary,failures}=runBalanceProbe()
  console.log('Set | Diffs | '+Object.keys(weight).join('/')+' | Mean area | Difficulty | Pressure | CV | s/diff')
  for(const r of summary)console.log([r.id,r.diffs,r.hist,r.area.toFixed(1),r.difficulty.toFixed(2),
    r.pressure.toFixed(3),r.cv.toFixed(3),r.seconds.toFixed(2)].join(' | '))
  if(failures.length){console.error(failures);process.exitCode=1}
  else console.log('B1–B9 passed. 36 campaign scenes, 342 differences, 1200 seeded replays.')
}
