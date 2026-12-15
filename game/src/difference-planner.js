import { buildScene, cloneScene } from './scene-builder.js'
import { PROP_TYPES } from './props.js'
import { createRandom, hashSeed, pick, randInt, shuffle } from './rng.js'
import { nearHueSwap } from './palettes.js'
import { centre, propBounds, gapBetween, expandHit } from './hit-regions.js'

export function buildPuzzle(spec) {
  const scene=buildScene(spec)
  const diffs=planDifferences(scene,createRandom(hashSeed(scene.seed,'diffs')))
  return {scene,diffs,variant:applyDifferences(scene,diffs)}
}
export function applyDifferences(scene,diffs) {
  const copy=cloneScene(scene)
  for(const {kind,propId,after} of diffs){
    if(kind==='add')copy.props.push({...after})
    else if(kind==='remove')copy.props=copy.props.filter(p=>p.id!==propId)
    else Object.assign(copy.props.find(p=>p.id===propId),after)
  }
  return copy
}
export function describeDifference({kind,before,after},p) {
  const name=(p.type[0].toUpperCase()+p.type.slice(1)).replaceAll('-',' ')
  const label={
    remove:'missing',add:'added',recolor:'recoloured',scale:after?.scale<p.scale?'smaller':'larger',
    count:before?.count+' → '+after?.count,mirror:'flipped',shift:after?.x<p.x?'moved left':'moved right',
    pattern:after?.pattern==='plain'?'now plain':'has '+after?.pattern,
    variant:p.type==='starfish'?'arms changed':p.type==='owl'?'eyes changed':'map changed'
  }
  return name+' '+label[kind]
}
function candidate(scene,p,kind,rng,bounds) {
  const t=PROP_TYPES[p.type],{tier}=scene
  let after, fraction=.55
  const fits=q=>bounds.every((b,j)=>j===q.z || gapBetween(propBounds(q),b)>=6)
  switch(kind){
    case 'add':
      if(!t.small || !fits(p))return
      after=p
      break
    case 'remove':
      if(scene.props.filter(q=>p!==q && Math.hypot(p.x-q.x,p.y-q.y)<=90).length<3)return
      after=null
      break
    case 'mirror':
      if(!t.asymmetric)return
      fraction=.32
      after={flip:!p.flip}
      break
    case 'recolor':
      if(['basket','tulip','screwdriver','clothes-peg','sock','chimney-pot','book-stack','candle','scroll','trowel','pocket-watch'].includes(p.type))return
      after={ink:nearHueSwap(p.ink,tier.hueMinDeg,tier.hueMinDeg+40,rng)}
      break
    case 'scale':
      after={scale:p.scale*(p.scale<.85?1.3:.72)}
      if(!fits({...p,...after}))return
      break
    case 'shift': {
      const step=randInt(rng,14,22)*pick(rng,[-1,1])
      after={x:p.x+step}
      if(!fits({...p,...after}))return
      break
    }
    case 'count': {
      if(!t.countRange || ['spring','shirt','jellyfish','coral'].includes(p.type))return
      const delta=scene.setIndex<2?2:1
      after={count:p.count+(p.count>=5?-delta:delta)}
      fraction=.19*delta
      break
    }
    case 'pattern':
      if(!t.patternable || ['sock','chimney-pot','mug'].includes(p.type))return
      after={pattern:{plain:'stripes',stripes:'dots',dots:'plain'}[p.pattern]}
      fraction=.3
      break
    case 'variant':
      if(t.variants<2)return
      after={variant:1-p.variant}
      fraction=p.type==='starfish'?.26:.18
  }
  const a=propBounds(p),b=propBounds({...p,...after})
  const estArea=Math.round(a.w*a.h*fraction)
  if(estArea<tier.minAreaPx || estArea>320320*tier.maxAreaFrac)return
  const x=Math.min(a.x,b.x)-8,y=Math.min(a.y,b.y)-8
  const region={x,y,w:Math.max(a.x+a.w,b.x+b.w)+8-x,h:Math.max(a.y+a.h,b.y+b.h)+8-y}
  if(x<8 || y<8 || x+region.w>608 || y+region.h>512)return
  const before=kind==='remove'?{...p}:kind==='add'?null:Object.fromEntries(Object.keys(after).map(k=>[k,p[k]]))
  const diff={kind,propId:p.id,before,after,region,estArea,hit:expandHit(region)}
  diff.label=describeDifference(diff,p)
  return diff
}
function additions(scene) {
  const sample=scene.props.find(p=>PROP_TYPES[p.type].small)
  if(!sample)return []
  const gaps=[]
  for(const [j,p] of scene.props.entries()){
    const q=scene.props[j+1]
    if(q && q.x-p.x>=126)gaps.push({...sample,id:'extra'+j,z:scene.props.length+gaps.length,
      x:Math.round((p.x+q.x)/2),y:Math.round((p.y+q.y)/2),scale:.9,slot:'gap'+j})
  }
  return gaps
}
function quadrant(d) {
  const {cx,cy}=centre(d)
  return Number(cx>308)+2*Number(cy>260)
}
export class PlanError extends Error {}
export function planDifferences(scene,rng) {
  const {tier,props}=scene, bounds=props.map(propBounds)
  for(let attempt=0;attempt<4;attempt++){
    if(attempt)rng=createRandom(hashSeed(scene.seed,'diffs',attempt))
    const plan=[...shuffle(rng,tier.kinds),...shuffle(rng,tier.kinds)]
    const choices={}
    for(const k of tier.kinds){
      const pool=k==='add'?additions(scene):props
      choices[k]=shuffle(rng,pool).map(p=>candidate(scene,p,k,rng,bounds)).filter(Boolean)
    }
    const result=[], occupancy=[0,0,0,0], used={}
    for(const preferred of plan.slice(0,tier.diffs)){
      for(const k of [preferred,...shuffle(rng,tier.kinds)]){
        if(used[k]>=Math.ceil(.4*tier.diffs))continue
        let best, value=-Infinity
        for(const d of choices[k]){
          let distance=800
          for(const taken of result)distance=Math.min(distance,gapBetween(taken.region,d.region))
          if(distance<12)continue
          const score=distance-1000*occupancy[quadrant(d)]
          if(score>value){value=score;best=d}
        }
        if(!best)continue
        used[k]=(used[k]||0)+1
        occupancy[quadrant(best)]++
        result.push({...best,id:'d'+(result.length+1)})
        break
      }
    }
    if(result.length===tier.diffs && Object.keys(used).length>=3 && occupancy.filter(Boolean).length>=3)return result
  }
  throw new PlanError(scene.id)
}
