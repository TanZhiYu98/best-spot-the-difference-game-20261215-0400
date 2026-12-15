import { paintScene } from './scene-painter.js'
import { PANEL } from './config.js'

export function renderPanelPair(puzzle,ratio=devicePixelRatio) {
  if(cache?.id===puzzle.scene.id && cache.ratio===ratio)return cache.pair
  const pair={left:printScene(puzzle.scene,ratio),right:printScene(puzzle.variant,ratio)}
  cache={id:puzzle.scene.id,ratio,pair}
  return pair
}
let cache
export function printScene(scene,ratio) {
  const image=document.createElement('canvas')
  image.width=PANEL.w*ratio
  image.height=PANEL.h*ratio
  const ctx=image.getContext('2d',{willReadFrequently:true})
  ctx.scale(image.width/PANEL.w,image.height/PANEL.h)
  paintScene(ctx,scene)
  return image
}
