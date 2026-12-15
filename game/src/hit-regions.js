import { PANEL } from './config.js'
import { PROP_TYPES } from './props.js'

export function propBounds(p) {
  const t=PROP_TYPES[p.type], a=Math.abs(Math.cos(p.rot)), b=Math.abs(Math.sin(p.rot))
  const w=(a*t.w+b*t.h)*p.scale, h=(a*t.h+b*t.w)*p.scale
  return {x:p.x-w/2,y:p.y-h/2,w,h}
}
export function gapBetween(a,b) {
  return Math.max(a.x-b.x-b.w,b.x-a.x-a.w,a.y-b.y-b.h,b.y-a.y-a.h)
}
export function expandHit(r) {
  const w=Math.max(44,r.w),h=Math.max(44,r.h)
  return {w,h,x:Math.max(0,Math.min(PANEL.w-w,r.x+(r.w-w)/2)),
    y:Math.max(0,Math.min(PANEL.h-h,r.y+(r.h-h)/2))}
}
export function panelToScene(vx,vy) {
  for(const panel of ['left','right']){
    const x=vx-PANEL[panel+'X'],y=vy-PANEL.y
    if(x>=0 && x<PANEL.w && y>=0 && y<PANEL.h)return {panel,x,y}
  }
  return null
}
export function sceneToPanel(panel,x,y) {
  return {vx:PANEL[panel+'X']+x,vy:PANEL.y+y}
}
export function hitTestDifference(diffs,foundIds,x,y) {
  let repeat=null
  for(const {hit:r,id} of diffs){
    if(x<r.x || y<r.y || x>r.x+r.w || y>r.y+r.h)continue
    if(!foundIds.has(id))return id
    repeat='repeat:'+id
  }
  return repeat
}
export const centre=({region:r})=>({cx:r.x+r.w/2,cy:r.y+r.h/2})
