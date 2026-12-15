import { centre } from './hit-regions.js'
import { remainingCount } from './hunt-state.js'
import { TIMING, PANEL } from './config.js'

export function installTestHooks(app) {
  window.render_game_to_text=()=>{
    const {screen,mode,hunt:h,muted,progress}=app
    const state={screen,mode,muted,selection:app.cursor,best:progress.best,
      coordinates:'Scene pixels from top left, right +x, down +y. Add panel origin to click.',panel:PANEL}
    if(!h)return JSON.stringify({...state,stars:progress.stars})
    const found=h.found.map(f=>f.id)
    return JSON.stringify({...state,sceneId:h.scene.id,seed:h.scene.seed,set:h.scene.setIndex+1,scene:h.scene.sceneIndex+1,
      timeLeft:+h.timeLeft.toFixed(1),timeLimit:h.timeLimit,remaining:remainingCount(h),total:h.diffs.length,found,
      diffs:h.diffs.map(d=>({id:d.id,kind:d.kind,label:d.label,...centre(d),found:found.includes(d.id)})),
      hints:h.hints,combo:h.combo.count,misses:h.misses.length,score:app.result?.score??h.score,stars:app.result?.stars,
      cursor:h.cursor,loupe:h.loupe,locked:h.lockedUntil>h.elapsed,next:app.result?.next})
  }
  window.advanceTime=ms=>{
    app.processInput()
    const frames=Math.round(ms/1000/TIMING.step)
    for(let i=0;i<frames;i++)app.step()
    app.paint()
  }
}
