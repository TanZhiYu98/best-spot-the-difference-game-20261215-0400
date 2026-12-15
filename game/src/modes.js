import { hashSeed } from './rng.js'

export const MODES=[
  {id:'expedition',key:'1',name:'Expedition',detail:'Collect stars across six sets'},
  {id:'timeAttack',key:'2',name:'Time Attack',detail:'90 seconds · +4s per find'},
  {id:'zen',key:'3',name:'Zen',detail:'Any scene · no clock'},
  {id:'daily',key:'4',name:'Daily Puzzle',detail:'Ten new finds each day'}
]
export function nextPuzzleSpec(mode,{setIndex,sceneIndex,runSeed,n,yyyymmdd}) {
  if(mode==='timeAttack')return {seed:hashSeed('ta',runSeed,n),tierIndex:Math.min(5,Math.floor(n/2))}
  if(mode==='daily')return {seed:hashSeed('daily',yyyymmdd),tierIndex:3}
  return {setIndex,sceneIndex}
}
