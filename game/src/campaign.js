import { SET_TIERS, SCENES_PER_SET as length } from './config.js'

export const CAMPAIGN={
  sets:SET_TIERS.length,scenesPerSet:length,totalScenes:SET_TIERS.length*length,
  totalDifferences:length*SET_TIERS.reduce((sum,t)=>sum+t.diffs,0)
}
const key='paper-twins-v1'
export function loadProgress(storage) {
  const valid=x=>Number.isFinite(x) && x>=0
  try {
    const data=JSON.parse((storage??localStorage).getItem(key))
    if([data.stars,data.bestTime].every(a=>Array.isArray(a) && a.length===CAMPAIGN.totalScenes && a.every(valid))
      && data.stars.every(n=>Number.isInteger(n) && n<=3) && valid(data.best.timeAttack)
      && typeof data.best.daily.date==='string' && valid(data.best.daily.score))return data
  }catch{}
  const empty=()=>Array(CAMPAIGN.totalScenes).fill(0)
  return {stars:empty(),bestTime:empty(),best:{timeAttack:0,daily:{date:'',score:0}}}
}
export function saveProgress(progress,storage) {
  try{(storage??localStorage).setItem(key,JSON.stringify(progress))}catch{}
}
export function recordResult(progress,s,j,{stars,timeS}) {
  const index=s*length+j
  progress.stars[index]=Math.max(progress.stars[index],stars)
  progress.bestTime[index]=Math.min(progress.bestTime[index]||Infinity,timeS)
  return progress
}
export function isUnlocked({stars},s,j) {
  const start=length*s
  if(s && stars.slice(start-length,start).filter(Boolean).length<4)return false
  return !j || stars[start+j-1]>0
}
