import test from 'node:test'
import assert from 'node:assert/strict'
import { PROP_TYPES } from '../game/src/props.js'
import { THEMES } from '../game/src/themes.js'
import { THEME_INKS, hexToHsl, nearHueSwap, hueDistance } from '../game/src/palettes.js'
import { createRandom, pick } from '../game/src/rng.js'
import { SET_TIERS } from '../game/src/config.js'

test('36 illustrated types with mirror and count candidates in each kit',()=>{
  assert.equal(Object.keys(PROP_TYPES).length,36)
  for (const {kit} of THEMES) {
    const types=kit.map(k=>PROP_TYPES[k])
    assert.equal(types.length,6)
    assert.ok(types.every(t=>t.draw))
    assert.ok(types.filter(t=>t.asymmetric).length>=2)
    assert.ok(types.some(t=>t.countRange))
  }
})
test('nearHueSwap respects range',()=>{
  const rng=createRandom(449)
  for (const {id,hueMinDeg:min} of SET_TIERS) for(let i=0;i<1000;i++){
    const a=pick(rng,THEME_INKS[id]), {s,l}=hexToHsl(a)
    assert.ok(s>=.35 && s<=.75 && l>=.35 && l<=.70)
    const b=nearHueSwap(a,min,min+40,rng), delta=hueDistance(a,b)
    assert.ok(delta>=min && delta<=min+40 && Math.abs(hexToHsl(b).l-l)<=.08)
  }
})
test('draw stays in bounds',()=>{
  for(const [type,t] of Object.entries(PROP_TYPES)) for(const flip of [false,true]){
    function point(x,y){
      assert.ok(Math.abs(flip?-x:x)<=t.w/2+4 && y>=-t.h/2-4 && y<=t.h/2+8,type+' '+[x,y])
    }
    function rect(x,y,w,h){point(x,y);point(x+w,y+h)}
    const ctx={beginPath(){},closePath(){},fill(){},stroke(){},lineTo:point,moveTo:point,
      ellipse(x,y,w,h){rect(x-w,y-h,2*w,2*h)},roundRect:rect}
    for(let variant=0;variant<t.variants;variant++) for(const count of t.countRange||[3])
      for(const pattern of ['plain','stripes','dots']) t.draw(ctx,{type,flip,pattern,count,variant})
  }
})
