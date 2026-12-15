import { VIEW, PANEL, SET_TIERS, TIMING } from './config.js'
import { buildPuzzle } from './difference-planner.js'
import { createHunt, tryFind, advanceHunt, remainingCount, huntOutcome, scoreHunt } from './hunt-state.js'
import { useHint } from './hint-system.js'
import { createRandom, hashSeed } from './rng.js'
import { MODES, nextPuzzleSpec } from './modes.js'
import { loadProgress, saveProgress, recordResult, isUnlocked } from './campaign.js'
import { panelToScene } from './hit-regions.js'
import { renderPanelPair } from './panel-cache.js'
import { paintFoundMarker, paintMissMark, paintHintPulse, paintCursorTwin, paintLoupe } from './marker-painter.js'
import { paintTopBar, paintRemaining, paintLedger, paintActionBar, actions } from './hud-painter.js'
import { paintTitle, paintPause, paintSceneClear, paintTimeUp } from './screens-painter.js'
import { colors as C, text, box } from './ui.js'
import { createInput, computeViewTransform } from './input.js'
import { createAudio } from './audio.js'
import { installTestHooks } from './test-hooks.js'

const app={screen:'title',mode:'expedition',progress:loadProgress(),cursor:0,run:{},muted:false,
  reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,paint,step,processInput,start,finish}
const canvas=document.getElementById('game'),c=canvas.getContext('2d')
const query=new URLSearchParams(location.search)
const audio=createAudio()
const transform=()=>computeViewTransform(innerWidth,innerHeight)
const input=createInput(canvas,transform)
const announce=value=>document.getElementById('status').textContent=value
const clamp=(value,max)=>Math.min(max,Math.max(0,value))
const mapOpen=()=>app.screen==='title'||app.screen==='setmap'
const canPlay=index=>app.mode==='zen' || isUnlocked(app.progress,index/6|0,index%6)

function menu() {
  app.screen='title'
  app.mode='expedition'
  app.hunt=app.result=app.hover=null
  app.cursor=app.progress.stars.findIndex((v,i)=>!v && canPlay(i))
  if(app.cursor<0)app.cursor=0
  announce('Paper Twins. Choose mode 1 to 4, or press Enter to play.')
}
function chooseMode(mode) {
  app.mode=mode
  app.run={n:0,score:0,yyyymmdd:new Date().toISOString().slice(0,10).replaceAll('-','')}
  if(mode==='timeAttack')app.run.runSeed=query.get('seed')??Math.floor(Math.random()*4294967296)
  if(mode==='daily'||mode==='timeAttack')start()
  else{
    app.screen='setmap'
    if(!canPlay(app.cursor))app.cursor=0
    announce('Choose a scene with the arrow keys and Enter.')
  }
}
function start(spec=nextPuzzleSpec(app.mode,{...app.run,setIndex:app.cursor/6|0,sceneIndex:app.cursor%6})) {
  app.puzzle=buildPuzzle(spec)
  app.hunt=createHunt({puzzle:app.puzzle,mode:app.mode,timeLeftS:app.run.time})
  app.hunt.score=app.run.score??0
  app.panels=renderPanelPair(app.puzzle)
  app.magnified=null
  app.rng=createRandom(hashSeed(app.puzzle.scene.seed,'hints'))
  app.screen='hunt'
  app.result=app.hover=null
  app.toggle=app.hold=false
  announce(app.hunt.scene.tier.name+'. Find '+app.hunt.diffs.length+' differences.')
}
function ledger(h) {
  return h.found.map(f=>({...h.diffs.find(d=>d.id===f.id),...f}))
}
function finish() {
  const h=app.hunt,outcome=huntOutcome(h)
  if(outcome==='playing'||app.screen!=='hunt')return
  const {setIndex:s,sceneIndex:j}=h.scene, result=scoreHunt(h)
  const success=outcome==='cleared', index=s*6+j+1
  app.screen=success?'clear':'timeUp'
  result.found=ledger(h)
  result.age=0
  result.next='Finish collection'
  if(index<36 && ['expedition','zen'].includes(app.mode)){
    result.nextScene=index%6+1
    result.next=SET_TIERS[index/6|0].name+' · Scene '+result.nextScene
  }
  if(app.mode==='expedition' && success)recordResult(app.progress,s,j,{stars:result.stars,timeS:h.elapsed})
  if(app.mode==='timeAttack'){
    result.next='Continue hunt'
    app.progress.best.timeAttack=Math.max(app.progress.best.timeAttack,result.score)
  }
  if(app.mode==='daily'){
    result.next='Back to menu'
    const date=app.run.yyyymmdd,best=app.progress.best.daily
    if(best.date!==date || best.score<result.score)app.progress.best.daily={date,score:result.score}
  }
  app.result=result
  if(!query.has('shot'))saveProgress(app.progress)
  audio.play(success?'clear':'locked')
  announce((success?'Scene clear. '+result.stars+' stars.':'Time up.')+' Score '+result.score)
}
function continueGame() {
  if(app.screen==='timeUp'){
    if(app.mode==='timeAttack')chooseMode(app.mode)
    else start()
  }else if(app.mode==='timeAttack'){
    app.run.n++
    // The clear total values the remaining clock. Carry those seconds only as time.
    app.run.score=app.hunt.score
    app.run.time=app.hunt.timeLeft
    start()
  }else if(app.mode==='daily'||app.cursor===35)menu()
  else{
    app.cursor++
    start()
  }
}
function selectSpot() {
  const h=app.hunt,{x,y}=h.cursor
  const {result,diffId}=tryFind(h,x,y)
  if(result==='found'){
    audio.play('find',{combo:h.combo.count})
    announce(h.diffs.find(d=>d.id===diffId).label+'. '+remainingCount(h)+' left.')
  }else if(result==='miss'){
    audio.play(h.lockedUntil>h.elapsed?'locked':'miss')
    announce(h.lockedUntil>h.elapsed?'Input locked briefly.':'Miss.')
  }
}
function mapAction({type,name,vx,vy,dx,dy}) {
  if(type==='move'){
    app.cursor=clamp(app.cursor+Math.sign(dx)+6*Math.sign(dy),35)
    app.screen='setmap'
    announce('Scene '+(app.cursor+1)+(canPlay(app.cursor)?'':' locked'))
  }
  if(name?.startsWith('mode'))return chooseMode(MODES[Number(name.at(-1))-1].id)
  if(name==='confirm' && canPlay(app.cursor))return start()
  if(name==='pause'||name==='menu')return menu()
  if(type!=='pointer' && type!=='select')return
  const i=Math.floor((vy-214)/122), row=Math.floor((vy-212)/82), col=Math.floor((vx-671)/94)
  app.hover=null
  if(vx>=48 && vx<=374 && MODES[i] && vy-214-122*i<=105){
    app.hover=MODES[i].id
    if(type==='select')chooseMode(app.hover)
  }else if(row>=0 && row<6 && col>=0 && col<6 && vx-671-94*col<=77 && vy-212-82*row<=65){
    const index=row*6+col
    if(canPlay(index)){
      app.hover=index
      if(type==='select'){app.cursor=index;start()}
    }else{
      app.hover='locked'
      if(type==='select')announce('Locked. Clear the preceding scene or four scenes in the preceding set.')
    }
  }
}
function handle(action) {
  let {type,name,vx,vy,dx,dy}=action
  if(name==='mute'){
    app.muted=!app.muted;audio.setMuted(app.muted)
    announce(app.muted?'Muted':'Sound on')
    return
  }
  if(mapOpen())return mapAction(action)
  const h=app.hunt,click=type==='select'
  if(name==='loupeRelease'){app.hold=false;h.loupe.on=app.toggle}
  if(app.screen!=='hunt'){
    const clear=app.screen==='clear'
    const shortcuts=clear && vy>=688 && vy<=732
    const menuButton=clear?shortcuts && vx>=1028 && vx<=1132:vx>=650 && vx<866 && vy>=430 && vy<496
    if(name==='menu'||(name==='pause' && app.screen!=='pause')||click && menuButton)return menu()
    const button=clear?(vx>=833 && vx<=1147 && vy>=608 && vy<=672) ||
      (shortcuts && vx>=848 && vx<=1012):vx>=413 && vx<629 && vy>=430 && vy<496
    if(name==='confirm'||name==='next'||name==='pause'||click && button){
      if(app.screen==='pause')app.screen='hunt'
      else continueGame()
    }
    return
  }
  if(click||type==='pointer'){
    const spot=panelToScene(vx,vy)
    app.hover=vy>=712 && vy<=776?actions.find(a=>vx>=a.x && vx<=a.x+a.w)?.name:null
    app.onPanel=Boolean(spot)
    if(spot)h.cursor=spot
    if(click)name=spot?'confirm':app.hover
  }
  if(type==='move'){
    h.cursor.x=clamp(h.cursor.x+dx,PANEL.w-1)
    h.cursor.y=clamp(h.cursor.y+dy,PANEL.h-1)
  }
  if(name==='confirm')selectSpot()
  if(name==='hint'){
    const hint=useHint(h,app.rng)
    if(hint.ok)audio.play('hint')
    announce(hint.ok?'Look inside the dashed circles.':hint.reason)
  }
  if(name==='mute')return handle({type:'key',name})
  if(name==='pause'){app.screen='pause';announce('Paused. Enter to resume or Q for menu.')}
  if(name==='loupe')app.toggle=!app.toggle
  if(name==='loupeHold')app.hold=true
  h.loupe={on:app.toggle||app.hold,x:h.cursor.x,y:h.cursor.y}
  finish()
}
function processInput() {
  for(const action of input.takeActions())handle(action)
  canvas.style.cursor=app.screen==='hunt' && app.onPanel?'none':
    app.hover==='locked'?'not-allowed':app.hover!=null?'pointer':'default'
}
function step() {
  if(app.screen==='hunt'){
    const old=Math.ceil(app.hunt.timeLeft)
    advanceHunt(app.hunt,TIMING.step)
    if(old<=15 && old!==Math.ceil(app.hunt.timeLeft))audio.play('tick')
    finish()
  }else if(app.screen==='clear')app.result.age+=TIMING.step
}
function paintHunt() {
  const h=app.hunt,found=ledger(h),miss=h.misses.at(-1),age=h.elapsed-(miss?.at??-1)
  paintTopBar(c,app)
  for(const side of ['left','right']){
    c.save()
    c.translate(PANEL[side+'X']+(!app.reduced && age<.18?3*Math.sin(age*87):0),PANEL.y)
    box(c,-5,-5,626,530,8,C.paper)
    c.beginPath();c.rect(0,0,PANEL.w,PANEL.h);c.clip()
    c.drawImage(app.panels[side],0,0,PANEL.w,PANEL.h)
    box(c,0,0,98,27,3,C.ink)
    text(c,side==='left'?'ORIGINAL':'COPY',49,14,14,C.paper,'center')
    for(const d of found)paintFoundMarker(c,d,app.reduced?1:h.elapsed-d.at,d.order)
    if(h.hints.active)paintHintPulse(c,h.hints.active,app.reduced?0:h.elapsed-h.hints.lastAt)
    if(miss)paintMissMark(c,miss.x,miss.y,age)
    c.restore()
  }
  if(h.loupe.on){
    app.magnified??=renderPanelPair(app.puzzle,Math.max(3,devicePixelRatio))
    paintLoupe(c,app.magnified,h.cursor.x,h.cursor.y)
  }
  paintCursorTwin(c,h.cursor,h.loupe.on)
  paintRemaining(c,remainingCount(h),h.diffs.length)
  paintLedger(c,found)
  paintActionBar(c,h,app.muted,app.hover)
}
function paint() {
  const {offX,offY,scale}=transform(),ratio=devicePixelRatio
  c.setTransform(ratio,0,0,ratio,0,0)
  c.fillStyle=C.bench;c.fillRect(0,0,innerWidth,innerHeight)
  c.save();c.translate(offX,offY);c.scale(scale,scale)
  c.beginPath();c.rect(0,0,VIEW.w,VIEW.h);c.clip()
  if(mapOpen())paintTitle(c,app)
  else if(app.screen==='clear')paintSceneClear(c,app.reduced?{...app.result,age:1}:app.result,app.panels)
  else{
    paintHunt()
    if(app.screen==='pause')paintPause(c,app)
    if(app.screen==='timeUp')paintTimeUp(c,app)
  }
  c.restore()
}
function resize() {
  canvas.width=innerWidth*devicePixelRatio
  canvas.height=innerHeight*devicePixelRatio
  if(app.hunt)app.panels=renderPanelPair(app.puzzle)
  paint()
}
let previous=performance.now(),pending=0
function frame(now) {
  pending+=Math.min(.25,(now-previous)/1000)
  previous=now
  processInput()
  while(pending>=TIMING.step){pending-=TIMING.step;step()}
  paint()
  requestAnimationFrame(frame)
}
menu()
installTestHooks(app)
if(query.has('set')){
  app.cursor=clamp((Number(query.get('set'))|0)-1,5)*6+clamp((Number(query.get('scene'))|0)-1,5)
  start()
}else if(query.has('seed'))chooseMode('timeAttack')
resize()
addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && app.screen==='hunt' && !query.has('shot'))app.screen='pause'
})
if(query.has('audit'))import('./pixel-audit.js').then(m=>m.runPixelAudit())
else if(query.has('shot'))import('./shot-scenes.js').then(m=>m.stageShot(query.get('shot'),app))
else requestAnimationFrame(frame)
