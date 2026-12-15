import { colors as C, text, box, circle, paperLogo } from './ui.js'
import { MODES } from './modes.js'
import { TIMING } from './config.js'

export function paintTopBar(c,app) {
  const h=app.hunt,{tier,setIndex,sceneIndex}=h.scene
  paperLogo(c,39,39)
  text(c,'Paper Twins',84,40,32,C.paper,'left',800,199)
  box(c,300,15,2,48,1,C.line)
  const mode=MODES.find(m=>m.id===h.mode).name
  const sub=h.mode==='timeAttack'?'Hunt '+(app.run.n+1):h.mode==='daily'?app.run.yyyymmdd:
    'Set '+(setIndex+1)+'   /   Scene '+(sceneIndex+1)+' of 6'
  text(c,mode+'     ·     '+sub,326,22,15,C.sky)
  text(c,tier.name,325,50,24,C.white)
  if(h.mode==='zen')text(c,'Unlimited time',902,39,24,C.mint,'center')
  else paintTimerBar(c,h.timeLeft/h.timeLimit,h.timeLeft,h.timeLeft<15 && !app.reduced)
  const combo=Math.min(3,h.combo.count)
  box(c,1128,14,133,50,13,combo>1?C.gold:C.line)
  text(c,'×'+Math.max(1,combo),1141,40,27,combo>1?C.ink:C.paper)
  text(c,'Combo',1185,40,17,combo>1?C.ink:C.muted)
}
export function paintTimerBar(c,frac,seconds,warn) {
  const color=seconds<15 || frac<.25?C.coral:C.gold
  const s=Math.ceil(seconds-1e-8)
  const value=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
  circle(c,715,39,14,null,color,3)
  box(c,710,18,10,4,1,color)
  c.beginPath();c.moveTo(715,30);c.lineTo(715,39);c.lineTo(722,43);c.stroke()
  for(const [j,ch] of [...value].entries())text(c,ch,752+j*19.84,40,32,color,'center')
  box(c,839,30,263,18,9,C.ink)
  c.save()
  if(warn)c.globalAlpha=.8+.2*Math.cos(seconds*8)
  box(c,841,32,259*Math.min(1,frac),14,7,color)
  for(let j=1;j<10;j++)box(c,840+26*j,32,2,14,1,C.ink)
  c.restore()
}
export function paintRemaining(c,remaining,total) {
  text(c,remaining,75,660,48,C.gold,'right',800)
  text(c,'left',86,665,26)
  for(let j=0;j<total;j++){
    const filled=j<total-remaining
    circle(c,165+18*j,660,6,filled?C.gold:null,filled?C.gold:C.muted,2)
  }
}
export function paintLedger(c,found) {
  box(c,395,629,2,62,1,C.line)
  text(c,'Ledger',420,660,18,C.muted)
  if(!found.length)text(c,'Mark a difference on either print to begin.',520,660,18,C.paper,'left',500)
  for(const [j,d] of found.slice(-4).entries()){
    const x=523+j%2*365,y=643+34*(j>>1)
    circle(c,x,y,12,C.gold);text(c,d.order,x,y,14,C.ink,'center')
    text(c,d.label,x+23,y,18,C.paper,'left',600,312)
  }
}
export const actions=[
  {name:'hint',key:'H',label:'Hint',x:20,w:267},
  {name:'loupe',key:'Z',label:'Twin loupe',x:300,w:280},
  {name:'pause',key:'P',label:'Pause',x:593,w:166},
  {name:'mute',key:'M',label:'Sound',x:772,w:152}
]
export function paintActionBar(c,h,muted=false,hover='') {
  const {cooldown,left}=h.hints
  const zen=h.mode==='zen'
  for(const {name,key,label,x,w} of actions){
    const active=name==='loupe' && h.loupe.on
    const disabled=name==='hint' && (!left || cooldown>0)
    box(c,x,716,w,64,13,C.ink)
    box(c,x,712,w,64,13,active?C.sky:C.line,hover===name && !disabled?C.paper:null)
    box(c,x+13,727,34,34,7,C.bench)
    text(c,key,x+30,745,18,C.paper,'center')
    const title=name==='mute' && muted?'Muted':label
    text(c,title,x+59,745,20,active?C.ink:disabled?C.muted:C.white)
    if(name==='hint'){
      const note=!left?'no charges':cooldown?'cooldown '+Math.ceil(cooldown)+'s':zen?'unlimited':'−10 s'
      text(c,note,x+185,756,15,C.mint,'center')
      if(!zen)for(let j=0;j<3;j++)circle(c,x+166+19*j,734,5,j<left?C.mint:null,C.mint,1.5)
      if(cooldown)box(c,x+12,772,(w-24)*(1-cooldown/TIMING.hintCooldownS),3,1,C.mint)
    }
    if(name==='loupe')text(c,zen?'2.2×': '1.5× time',x+w-13,745,15,active?C.ink:C.sky,'right')
  }
  const locked=h.lockedUntil>h.elapsed
  text(c,locked?'Locked':'Misses',1002,730,15,locked?C.coral:C.muted,'center')
  text(c,locked?Math.ceil(h.lockedUntil-h.elapsed)+'s':h.misses.length,1002,760,26,C.coral,'center')
  box(c,1070,720,2,49,1,C.line)
  text(c,'Score',1248,730,15,C.muted,'right')
  text(c,h.score.toLocaleString('en-US'),1248,760,28,C.paper,'right')
}
