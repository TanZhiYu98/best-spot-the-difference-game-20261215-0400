export const THEME_INKS = Object.fromEntries(Object.entries({
  market:[8,185,28,46,345,207,158,14,220],
  glasshouse:[155,92,172,345,48,9,196,281,128],
  clockwork:[22,42,204,5,36,174,355,215,31],
  rooftop:[355,191,41,223,14,168,325,253,199],
  aquarium:[173,322,24,189,268,45,9,198,155],
  library:[354,158,30,206,9,262,184,42,338]
}).map(([key,hues])=>[key,hues.map((h,i)=>hslToHex({h,s:[.69,.54,.73,.51][i%4],l:[.58,.43,.61,.53,.62][i%5]}))]))

export function hexToHsl(ink) {
  const [r,g,b]=ink.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
  const hi=Math.max(r,g,b), lo=Math.min(r,g,b), span=hi-lo, l=(hi+lo)/2
  const sector=hi===r?(g-b)/span:hi===g?2+(b-r)/span:4+(r-g)/span
  return {h:span?(sector*60+360)%360:0,s:span?span/(1-Math.abs(2*l-1)):0,l}
}
export function hslToHex({h,s,l}) {
  const chroma=(1-Math.abs(2*l-1))*s
  return '#'+[0,8,4].map(offset=>{
    const k=(h/30+offset+12)%12
    const value=l-chroma/2*Math.max(-1,Math.min(1,k-3,9-k))
    return Math.round(255*value).toString(16).padStart(2,'0')
  }).join('')
}
export function hueDistance(a,b) {
  return Math.abs((hexToHsl(a).h-hexToHsl(b).h+540)%360-180)
}
export function nearHueSwap(ink,min,max,rng) {
  const base=hexToHsl(ink)
  const turn=min+1+rng()*(max-min-2)
  return hslToHex({...base,h:base.h+(rng()<.5?-turn:turn)})
}
