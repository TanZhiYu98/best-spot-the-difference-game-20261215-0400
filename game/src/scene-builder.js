import { SET_TIERS } from './config.js'
import { THEMES } from './themes.js'
import { PROP_TYPES } from './props.js'
import { THEME_INKS } from './palettes.js'
import { createRandom, hashSeed, pick, randInt, shuffle } from './rng.js'

export function buildScene(spec) {
  const setIndex=spec.tierIndex ?? spec.setIndex, sceneIndex=spec.sceneIndex ?? 0
  const seed=spec.seed ?? sceneSeed(setIndex,sceneIndex)
  const tier=SET_TIERS[setIndex], theme=THEMES.find(t=>t.id===(spec.themeId ?? tier.id))
  const rng=createRandom(seed), props=[]
  const backdrop={variant:randInt(rng,0,3),sunX:randInt(rng,110,500),
    skyInk:pick(rng,['#74c5dc','#7fb5df','#9c9fd2','#69c6c8'])}
  const rows=theme.slotRows
  for(const [r,row] of rows.entries()){
    const count=Math.floor(tier.props/rows.length)+(r<tier.props%rows.length?1:0)
    const extra=setIndex>=3 && (r+sceneIndex)%3===0
    const gap=extra?randInt(rng,1,count-1):-1
    const pitch=(row.x1-row.x0)/(count+Number(extra))
    let types=theme.kit
    if(theme.id==='rooftop')types=row.kind==='line'?['shirt','sock','shirt','sock','pigeon','clothes-peg']:
      ['pigeon','antenna','chimney-pot','pigeon','chimney-pot','antenna']
    const bag=shuffle(rng,types)
    for(let j=0;j<count;j++){
      const x=Math.round(row.x0+pitch*(j+.5+Number(gap>=0 && j>=gap)))+randInt(rng,-5,5)
      const type=bag[j] ?? pick(rng,types), t=PROP_TYPES[type]
      const size=[1.42,1.32,1.18,1.04,1,.97][setIndex]
      let scale=j===r%count?1:size+randInt(rng,-9,9)*.01
      if(t.small && type==='clothes-peg')scale=.72
      const reach=t.w*scale/2
      let y=row.y+Math.round(21-reach)
      if(row.kind==='line')y=Math.round(row.y-32+80*x/616*(1-x/616)+reach*.82)
      if(row.kind==='free')y=row.y+randInt(rng,-6,6)
      const ink=pick(rng,THEME_INKS[theme.id].filter(col=>col!==props.at(-1)?.ink))
      const z=props.length
      props.push({id:'p'+String(z+1).padStart(2,'0'),type,x,y,scale,ink,accent:'#fff1cf',
        count:t.countRange?randInt(rng,...t.countRange):3,pattern:t.patternable?pick(rng,['stripes','dots','plain']):'plain',
        variant:randInt(rng,0,t.variants-1),flip:t.asymmetric && rng()<.5,rot:0,z,slot:'s'+r+'-'+j})
    }
  }
  const id=spec.seed==null?'S'+(setIndex+1)+'-'+(sceneIndex+1):theme.id+'-'+seed
  return {id,seed,themeId:theme.id,setIndex,sceneIndex,tier,backdrop,props}
}
export const sceneSeed=(s,j)=>hashSeed('paper-twins',s,j)
export const cloneScene=scene=>structuredClone(scene)
