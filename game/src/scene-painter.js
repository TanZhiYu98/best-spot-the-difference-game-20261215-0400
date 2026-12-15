import { paintBackdrop } from './backdrops.js'
import { PROP_TYPES } from './props.js'
import { createRandom, hashSeed } from './rng.js'
import { PANEL } from './config.js'

export function paintScene(ctx,scene) {
  ctx.save()
  paintBackdrop(ctx,scene)
  for(const prop of scene.props){
    ctx.save()
    ctx.translate(prop.x,prop.y)
    ctx.rotate(prop.rot)
    ctx.scale(prop.flip?-prop.scale:prop.scale,prop.scale)
    PROP_TYPES[prop.type].draw(ctx,prop)
    ctx.restore()
  }
  const grain=createRandom(hashSeed(scene.seed,'grain'))
  ctx.globalAlpha=.05
  for(let i=0;i<2400;i++){
    ctx.fillStyle=i%2?'#000':'#fff'
    ctx.fillRect(Math.floor(grain()*PANEL.w),Math.floor(grain()*PANEL.h),1,1)
  }
  ctx.restore()
}
