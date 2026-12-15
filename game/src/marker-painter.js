import { centre } from './hit-regions.js'
import { TIMING, PANEL } from './config.js'
import { colors as C, circle, text } from './ui.js'

export function paintFoundMarker(c,d,age,order) {
  const {cx,cy}=centre(d)
  const r=Math.max(22,Math.hypot(d.region.w,d.region.h)/2+6)
  const t=Math.min(1,age/TIMING.ringDrawS)
  c.save()
  c.lineCap='round'
  c.beginPath();c.arc(cx,cy,r,-Math.PI/2,Math.PI*(2*(1-(1-t)**3)-.5))
  stroke(c,C.gold,4)
  if(age<.4){
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5+order, reach=r+age*(55+j*3)
      c.fillStyle=[C.mint,C.gold,C.paper][j%3]
      c.globalAlpha=1-age/.4
      c.fillRect(cx+Math.cos(a)*reach,cy+Math.sin(a)*reach+60*age*age,5,8)
    }
  }
  c.globalAlpha=1
  if(t>.15){
    const x=Math.min(601,cx+r*.71),y=Math.max(15,cy-r*.71)
    circle(c,x,y,13+3*Math.sin(t*Math.PI),C.gold,C.ink,2)
    text(c,order,x,y,16,C.ink,'center',800)
  }
  c.restore()
}
function stroke(c,color,width) {
  c.strokeStyle=C.ink;c.lineWidth=width+3;c.stroke()
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
export function paintMissMark(c,x,y,age) {
  if(age>.5)return
  c.save();c.globalAlpha=1-age*2;c.lineCap='round'
  c.beginPath()
  for(const s of [-1,1]){c.moveTo(x-12,y-12*s);c.lineTo(x+12,y+12*s)}
  stroke(c,C.coral,6)
  c.restore()
}
export function paintHintPulse(c,{cx,cy,r},age) {
  c.save()
  c.beginPath();c.arc(cx,cy,r+6*Math.sin(age*5),0,2*Math.PI)
  c.fillStyle='#5FD3B323';c.fill();c.setLineDash([13,7]);c.lineDashOffset=-age*24
  stroke(c,C.mint,5)
  c.restore()
}
export function paintCursorTwin(c,{x,y,panel},magnified=false) {
  for(const side of ['left','right']){
    c.save();c.translate(PANEL[side+'X']+x,PANEL.y+y)
    c.beginPath()
    if(!magnified)c.arc(0,0,10,0,Math.PI*2)
    for(let j=0;j<4;j++){
      c.moveTo(0,magnified?49:5);c.lineTo(0,magnified?66:17);c.rotate(Math.PI/2)
    }
    stroke(c,side===panel?'white':C.sky,2)
    c.restore()
  }
}
export function paintLoupe(c,panels,x,y) {
  for(const side of ['left','right']){
    c.save()
    c.translate(PANEL[side+'X']+x,PANEL.y+y)
    circle(c,0,0,70,C.ink,C.ink,12)
    c.clip();c.scale(2.2,2.2)
    c.drawImage(panels[side],-x,-y,PANEL.w,PANEL.h)
    c.restore()
    circle(c,PANEL[side+'X']+x,PANEL.y+y,70,null,C.sky,6)
  }
}
