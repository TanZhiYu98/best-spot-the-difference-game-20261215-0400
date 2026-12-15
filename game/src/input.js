import { VIEW } from './config.js'

export function createInput(canvas,getTransform) {
  const queue=[]
  const keys={h:'hint',z:'loupe',shift:'loupeHold',p:'pause',escape:'pause',m:'mute',
    n:'next',enter:'confirm',' ':'confirm',q:'menu',1:'mode1',2:'mode2',3:'mode3',4:'mode4'}
  const dirs={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}
  const wasd={w:'arrowup',a:'arrowleft',s:'arrowdown',d:'arrowright'}
  const target=canvas.ownerDocument?.defaultView??canvas
  target.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey)return
    const k=e.key.toLowerCase(),dir=dirs[wasd[k]??k]
    if(k==='f' && !e.repeat){
      if(document.fullscreenElement)document.exitFullscreen()
      else canvas.requestFullscreen?.().catch(()=>{})
    }
    if(!dir && !keys[k])return
    e.preventDefault()
    if(dir){
      const step=e.shiftKey?4:12
      queue.push({type:'move',dx:dir[0]*step,dy:dir[1]*step})
    }else if(!e.repeat)queue.push({type:'key',name:keys[k]})
  })
  const release=()=>queue.push({type:'key',name:'loupeRelease'})
  target.addEventListener('keyup',e=>{if(e.key==='Shift')release()})
  target.addEventListener('blur',release)
  for(const event of ['pointermove','pointerdown'])canvas.addEventListener(event,e=>{
    if(event==='pointerdown' && e.button!==0)return
    queue.push({type:event==='pointerdown'?'select':'pointer',...windowToView(getTransform(),e.clientX,e.clientY)})
  })
  return {takeActions:()=>queue.splice(0)}
}
export function computeViewTransform(w,h) {
  const scale=Math.min(w/VIEW.w,h/VIEW.h)
  return {scale,offX:(w-VIEW.w*scale)/2,offY:(h-VIEW.h*scale)/2}
}
export function windowToView(t,x,y) {
  return {vx:(x-t.offX)/t.scale,vy:(y-t.offY)/t.scale}
}
