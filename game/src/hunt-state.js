import { TIMING as T, SCORING as S } from './config.js'
import { hitTestDifference } from './hit-regions.js'

export function createHunt({puzzle,mode='expedition',timeLeftS=T.timeAttackStartS}) {
  const zen=mode==='zen'
  const timeLimit=zen?Infinity:mode==='timeAttack'?timeLeftS:puzzle.scene.tier.timeLimitS
  return {...puzzle,mode,timeLimit,timeLeft:timeLimit,elapsed:0,score:0,found:[],misses:[],
    missWindow:[],lockedUntil:0,combo:{count:0,lastAt:-Infinity},
    hints:{left:zen?Infinity:T.hintsPerScene,used:0,cooldown:0,active:null},
    cursor:{x:308,y:260,panel:'left'},loupe:{on:false,x:308,y:260}}
}
export const remainingCount=h=>h.diffs.length-h.found.length
export const huntOutcome=h=>!remainingCount(h)?'cleared':h.timeLeft<=0?'timeUp':'playing'

export function tryFind(h,x,y) {
  if(huntOutcome(h)!=='playing')return {result:'over'}
  const at=h.elapsed
  if(at<h.lockedUntil)return {result:'locked'}
  const id=hitTestDifference(h.diffs,new Set(h.found.map(f=>f.id)),x,y)
  if(id?.startsWith('repeat:'))return {result:'repeat',diffId:id.slice(7)}
  if(id){
    h.found.push({id,at,order:h.found.length+1})
    const count=at-h.combo.lastAt<=T.comboWindowS?h.combo.count+1:1
    h.combo={count,lastAt:at}
    h.score+=S.find*S.comboMult[Math.min(3,count)]
    if(h.mode==='timeAttack')h.timeLeft+=T.timeAttackFindBonusS
    if(h.hints.active?.targetId===id)h.hints.active=null
    return {result:'found',diffId:id}
  }
  h.misses.push({x,y,at})
  h.score=Math.max(0,h.score-S.missPenalty)
  h.timeLeft=Math.max(0,h.timeLeft-T.missPenaltyS)
  h.missWindow=h.missWindow.filter(t=>at-t<=T.spamWindowS)
  h.missWindow.push(at)
  if(h.missWindow.length>=T.spamMisses){
    h.lockedUntil=at+T.lockoutS
    h.missWindow=[]
  }
  return {result:'miss'}
}
export function advanceHunt(h,dt) {
  if(huntOutcome(h)!=='playing')return
  h.elapsed+=dt
  h.timeLeft=Math.max(0,h.timeLeft-dt*(h.loupe.on?T.loupeDrainMult:1))
  if(h.timeLeft<1e-8)h.timeLeft=0
  if(h.elapsed-h.combo.lastAt>T.comboWindowS)h.combo.count=0
  h.hints.cooldown=Math.max(0,h.hints.cooldown-dt)
  if(h.hints.cooldown<1e-8)h.hints.cooldown=0
  if(h.hints.active && h.hints.active.until<=h.elapsed+1e-8)h.hints.active=null
}
export function scoreHunt(h) {
  const clear=huntOutcome(h)==='cleared'
  const timeBonus=clear && Number.isFinite(h.timeLeft)?Math.floor(h.timeLeft)*S.timeBonusPerS:0
  const fraction=h.mode==='zen'?1:h.timeLeft/h.timeLimit
  let stars=0
  if(clear){
    stars=fraction>=.4 && h.misses.length<=2 && !h.hints.used?3:
      fraction>=.15 && h.hints.used<=1?2:1
  }
  return {score:h.score+timeBonus,stars,timeBonus}
}
