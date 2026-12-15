import { colors as C, text, box, circle, star, paperLogo } from './ui.js'
import { SET_TIERS } from './config.js'
import { MODES } from './modes.js'
import { isUnlocked } from './campaign.js'
import { buildScene } from './scene-builder.js'
import { printScene } from './panel-cache.js'
import { paintFoundMarker } from './marker-painter.js'

export function paintTitle(c,app) {
  paperLogo(c,84,84,2.25)
  for(const [j,letter] of [...'Paper Twins'].entries()){
    c.save()
    c.translate(200+[0,49,94,143,187,221,251,303,347,380,428][j],80)
    c.rotate([-.06,.03,-.025,.06][j%4])
    text(c,letter,2,6,78,C.ink,'center',900)
    text(c,letter,0,0,78,j%2?C.paper:C.gold,'center',900)
    c.restore()
  }
  text(c,'Spot the difference',1226,61,32,C.paper,'right')
  text(c,'36 scenes · 6 sets · 342 differences',1226,102,22,C.mint,'right')
  text(c,'Choose a mode',51,179,24)
  for(const [j,m] of MODES.entries()){
    const y=214+122*j,selected=m.id===app.mode
    const color=[C.gold,C.coral,C.mint,C.sky][j]
    box(c,48,y+5,326,105,17,C.ink)
    box(c,48,y,326,105,17,selected?color:C.line,app.hover===m.id?C.white:null)
    box(c,66,y+20,41,41,11,selected?C.ink:color)
    text(c,m.key,86,y+41,24,selected?C.white:C.ink,'center')
    text(c,m.name,124,y+40,25,selected?C.ink:C.white)
    text(c,m.detail,68,y+79,17,selected?C.ink:C.paper,'left',500)
  }
  paintSetMap(c,app.progress,app.cursor,app.mode,app.hover)
  box(c,48,721,1180,2,1,C.line)
  text(c,app.hover==='locked'?'Clear the previous scene, or four scenes to open the next set.':
    'Compare both prints. Click a difference on either side.',51,756,18,C.paper)
  text(c,'Arrows to move    ·    Enter to play    ·    M for sound',1226,756,17,C.muted,'right')
}
const thumbs=[]
export function paintSetMap(c,progress,cursor,mode,hover) {
  const zen=mode==='zen'
  text(c,zen?'Zen collection':'Expedition map',426,179,24)
  const earned=progress.stars.reduce((n,s)=>n+s,0)
  star(c,1118,177,15,C.gold);text(c,earned+' / 108',1225,179,21,C.paper,'right')
  for(const [s,tier] of SET_TIERS.entries()){
    const y=212+82*s
    text(c,tier.name,426,y+24,19,C.paper,'left',700,228)
    text(c,tier.diffs+' differences',426,y+51,15,C.muted,'left',500)
    for(let j=0;j<6;j++){
      const index=s*6+j,x=671+j*94
      const locked=!zen && !isUnlocked(progress,s,j)
      const selected=index===cursor
      if(!thumbs[index])thumbs[index]=printScene(buildScene({setIndex:s,sceneIndex:j}),.125)
      box(c,x-3,y-3,83,71,6,selected?C.gold:C.line,hover===index?C.white:null)
      c.drawImage(thumbs[index],x,y)
      if(locked){
        box(c,x,y,77,65,2,'#1b2033c9')
        circle(c,x+38,y+26,8,null,C.paper,3)
        box(c,x+26,y+26,24,19,4,C.paper);circle(c,x+38,y+35,3,C.ink)
      }else{
        box(c,x,y,22,21,3,selected?C.gold:C.ink)
        text(c,j+1,x+11,y+11,14,selected?C.ink:C.white,'center')
        if(progress.stars[index]){
          box(c,x,y+42,77,23,3,'#1b2033da')
          for(let k=0;k<3;k++)star(c,x+16+22*k,y+53,10,k<progress.stars[index]?C.gold:C.line)
        }
      }
    }
  }
}
export function paintSceneClear(c,result,panels) {
  text(c,'Scene clear!',640,57,48,C.white,'center',800)
  for(const [j,side] of ['left','right'].entries()){
    c.save();c.translate(94+j*566,112);c.scale(.85,.85)
    box(c,-6,-6,628,532,8,C.paper)
    c.drawImage(panels[side],0,0,616,520)
    for(const [i,d] of result.found.entries())paintFoundMarker(c,d,1,i+1)
    c.restore()
  }
  box(c,96,578,1088,176,24,C.ink)
  for(let i=0;i<3;i++){
    const t=Math.min(1,Math.max(0,(result.age-i*.14)*4))
    star(c,185+i*85,660,40*t,i<result.stars?C.gold:C.line)
  }
  text(c,'Score',516,632,20,C.muted,'center')
  text(c,result.score.toLocaleString('en-US'),516,682,40,C.white,'center')
  text(c,'Time bonus',712,632,20,C.muted,'center')
  text(c,'+'+result.timeBonus,712,682,36,C.mint,'center')
  box(c,833,608,314,64,16,C.gold)
  text(c,result.next,990,641,21,C.ink,'center',700,290)
  const action=result.nextScene?'N  Play scene '+result.nextScene:'N  Continue'
  text(c,action,930,710,17,C.paper,'center')
  text(c,'Esc  Menu',1080,710,17,C.paper,'center')
}
export function paintTimeUp(c,app) {
  dialog(c,"Time’s up",app.hunt.found.length+' found   ·   '+app.result.score+' points','Retry')
}
export function paintPause(c,app) {
  dialog(c,'Paused',app.hunt.scene.tier.name,'Resume')
  text(c,'H  Hint      Z  Loupe      M  '+(app.muted?'Unmute':'Mute')+'      F  Fullscreen',640,588,18,C.paper,'center')
}
function dialog(c,title,subtitle,action){
  box(c,0,0,1280,800,0,'#141932dc')
  box(c,368,228,544,325,26,C.paper)
  text(c,title,640,305,48,C.ink,'center',800)
  text(c,subtitle,640,369,24,C.bench,'center')
  box(c,413,430,216,66,14,C.gold);box(c,650,430,216,66,14,C.bench)
  text(c,action+'   ↵',521,464,22,C.ink,'center');text(c,'Menu   Q',758,464,22,C.white,'center')
}
