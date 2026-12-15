import { TIMING as T, SCORING } from './config.js'
import { centre } from './hit-regions.js'
import { huntOutcome } from './hunt-state.js'

export function useHint(h,rng) {
  const targetId=chooseHintTarget(h), hints=h.hints
  if(!targetId)return {ok:false,reason:'none-left'}
  if(huntOutcome(h)!=='playing')return {ok:false,reason:'over'}
  if(!hints.left)return {ok:false,reason:'no-charges'}
  if(hints.cooldown)return {ok:false,reason:'cooldown'}
  const level=hints.lastId===targetId && h.elapsed-hints.lastAt<=T.hintRepeatWindowS?2:1
  const circle=hintCircle(h.diffs.find(d=>d.id===targetId),level,rng)
  hints.active={targetId,level,...circle,until:h.elapsed+T.hintShowS}
  hints.lastId=targetId
  hints.lastAt=h.elapsed
  hints.cooldown=T.hintCooldownS
  hints.used++
  hints.left--
  h.timeLeft=Math.max(0,h.timeLeft-T.hintCostS)
  if(h.mode!=='zen')h.score=Math.max(0,h.score-SCORING.hintPenalty)
  return {ok:true,targetId,circle}
}
export function chooseHintTarget(h) {
  return h.diffs.filter(d=>!h.found.some(f=>f.id===d.id))
    .sort((a,b)=>a.estArea-b.estArea || Number(a.id.slice(1))-Number(b.id.slice(1)))[0]?.id
}
export function hintCircle(diff,level,rng) {
  const {cx,cy}=centre(diff)
  const extent=Math.hypot(diff.region.w,diff.region.h)/2
  if(level===2)return {cx,cy,r:Math.max(44,extent)}
  const angle=rng()*Math.PI*2, offset=rng()*Math.min(36.8,92-extent)
  return {cx:cx+offset*Math.cos(angle),cy:cy+offset*Math.sin(angle),r:92}
}
