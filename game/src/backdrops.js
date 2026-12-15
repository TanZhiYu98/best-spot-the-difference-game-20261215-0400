import { createRandom, hashSeed, randInt, pick } from './rng.js'
import { THEMES } from './themes.js'

export function paintBackdrop(c,scene) {
  const rng=createRandom(hashSeed('paper',scene.seed))
  const int=(a,b)=>randInt(rng,a,b)
  const {themeId:id,backdrop}=scene
  const rows=THEMES.find(t=>t.id===id).slotRows
  const dark='#302e48', cream='#fff2cb', shade='#211a3838'
  function block(color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  function disc(color,x,y,r) {
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function sky(...colors){
    const g=c.createLinearGradient(0,0,0,520)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    block(g,0,0,616,520)
  }
  function cut(color,...points){
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  function plank(y,tone,edge){
    block(shade,0,y,616,26);block(edge,0,y,616,17)
    block(tone,0,y+2,616,10);block(cream,0,y,616,2)
    for(let x=9;x<616;x+=51)disc(edge,x,y+7,2)
  }
  if(id==='rooftop'){
    sky(backdrop.skyInk,'#ffe4ae','#f69875','#995a80')
    disc('#fff7ce',backdrop.sunX,82,53)
    for(let j=0;j<16;j++){
      const x=int(-40,620), y=int(14,238)
      cut('#fff9e5bf',x-44,y,x-15,y-5,x-6,y-15,x+7,y-17,x+21,y-7,x+42,y-4,x+65,y)
    }
    for(let j=0;j<9;j++){
      const x=int(60,600),y=int(8,132)
      cut('#49516b',x-10,y,x,y+4,x+9,y-2,x,y+7)
    }
    for(const [level,color] of [[225,'#bd8590'],[262,'#996983']]){
      for(let x=-5;x<630;x+=32){
        const h=int(24,130)
        block(color,x,level-h,33,h+58)
        block(color,x+9,level-h-10,8,15)
        for(let y=level-h+9;y<level;y+=13)block('#ffe0a880',x+6,y,8,6)
      }
    }
    {
      for(let layer=0;layer<3;layer++){
        const top=rows[layer*2+1].y+20
        for(let x=-int(5,114);x<616;){
          const w=int(112,160), face=pick(rng,['#e78364','#ebaa6e','#6e8fa6','#d46d67','#c58686'])
          const trim=['#96516a','#684867','#423960'][layer]
          block(face,x,top,w,160);block(shade,x+w*.74,top,w*.26,160)
          const spacing=int(38,49),lit=pick(rng,['#ffd89a','#796286','#f8b378'])
          for(let y=top+29;y<top+142;y+=50)for(let j=15;j<w-22;j+=spacing){
            block(trim,x+j-2,y-3,24,36)
            block(lit,x+j,y,19,29)
            block(trim,x+j+8,y,3,30);block(trim,x+j,y+9,20,3)
            block(cream,x+j-4,y+29,28,3)
            if(rng()<.26){
              block('#904353',x+j-4,y+22,27,8)
              for(let u=-2;u<23;u+=5){
                disc('#29635c',x+j+u,y+19,5)
                disc(u%2?'#ffd449':'#ff7567',x+j+u,y+16,2.5)
              }
            }
          }
          block(trim,x+9,top-27,18,30);block(trim,x+6,top-31,24,6)
          block(trim,x,top-3,w,20);block('#ffce95',x,top-3,w,3)
          for(let u=x+3;u<x+w-4;u+=12)block('#ffffff45',u,top+4,8,4)
          x+=w
        }
        block('#ffe7c92c',0,top+18,616,128)
      }
      for(const {kind,y} of rows)if(kind==='line'){
        for(const x of [5,602]){
          block(dark,x,y-48,9,148);block('#9d6370',x+1,y-46,3,136)
          block(dark,x-3,y-49,15,5)
        }
        c.beginPath();c.moveTo(0,y-32);c.quadraticCurveTo(308,y+8,616,y-32)
        c.strokeStyle=dark;c.lineWidth=3;c.stroke()
        for(let x=25;x<610;x+=89){
          const knot=y-32+80*(x/616)*(1-x/616)
          block('#75404b',x,knot-5,5,12);block('#ffe495',x,knot-5,3,10)
        }
      }
    }
    return
  }
  if(id==='market'){
    sky(backdrop.skyInk,'#ffe4ae','#df9372')
    disc('#fff8d1',backdrop.sunX,105,52)
    for(let j=0;j<9;j++){
      const x=int(0,600),y=int(40,175)
      cut('#fff5dc',x-40,y,x-9,y-6,x,y-15,x+19,y-8,x+38,y)
    }
    cut('#569090',0,225,0,110,42,94,80,127,135,118,201,164,305,206,483,154,616,92,616,227)
    block('#458e9d',0,218,616,302)
    block('#317693',0,306,616,214)
    for(let j=0;j<165;j++){
      const x=int(0,616),y=int(218,520)
      block(j%3?'#bbf9e578':'#23648b',x,y,int(6,64),int(1,3))
    }
    for(let j=0;j<4;j++){
      const x=64+j*151+int(-14,22), y=398+int(-15,11)
      cut('#363d60',x-40,y,x+42,y,x+27,y+11,x-20,y+11)
      block(dark,x-1,y-46,3,46)
      cut(cream,x-5,y-44,x-5,y-4,x-30,y-4)
      cut(j%2?'#ff8165':'#f4be5f',x+5,y-38,x+5,y-4,x+31,y-4)
    }
    for(let x=0;x<616;x+=44) {
      const color=x%88?cream:'#d9514e'
      block(color,x,0,44,32);disc(color,x+22,30,22)
    }
    for(const {y} of rows){
      for(let x=0;x<616;x+=102){
        block('#955354',x,y+7,101,56)
        for(let v=10;v<55;v+=16)block('#dc935f',x+3,y+v,96,12)
        for(let u=12;u<93;u+=15)disc(pick(rng,['#f9b935','#81a64b','#c65339']),x+u,y+8,11)
      }
      plank(y+31,'#ffcb83','#873f49')
    }
    for(const x of [0,604])block('#623f50',x,0,12,520)
    return
  }
  if(id==='aquarium'){
    sky('#39bfc2','#256294','#201940')
    for(let j=0;j<9;j++){
      const x=int(0,720)
      cut('#defaff12',x,0,x+45,0,x-135,490,x-320,490)
    }
    c.strokeStyle='#a2ffff57';c.lineWidth=3
    for(let j=0;j<35;j++){
      c.beginPath();c.ellipse(int(0,616),int(-10,56),int(23,80),11,0,0,Math.PI);c.stroke()
    }
    for(let j=0;j<95;j++)disc('#bdfafe70',int(0,616),int(0,520),int(1,3))
    for(let x=0;x<680;x+=36){
      const y=int(410,507)
      cut('#18325a',x-42,520,x,y,x+23,y-9,x+56,520)
      for(let s=0;s<4;s++)cut('#17707a',x,520,x+int(-36,36),y-40,x+9,520)
      disc('#171e41',x,532,int(30,52))
    }
    return
  }
  if(id==='glasshouse'){
    sky('#92dbde','#f8e6a6','#429074')
    for(let x=0;x<616;x+=88) {
      block('#356468',x,0,7,520)
      cut('#ffffff40',x+8,0,x+72,0,x+8,170)
    }
    for(let j=0;j<76;j++){
      const x=int(0,616), y=int(0,520)
      if(x<40 || x>580 || y<36)cut('#287663',x-12,y-22,x+10,y-3,x+8,y+20,x-8,y+2)
    }
  }else if(id==='clockwork'){
    sky('#d9925c','#8d4c46')
    for(let x=9;x<616;x+=21)for(let y=10;y<520;y+=21)disc('#6f3745',x,y,2)
    for(let x=0;x<616;x+=153)block('#5b3344',x,0,6,520)
    block('#cf8055',0,462,616,58)
  }else{
    sky('#583c51','#341f37')
    for(let x=0;x<616;x+=76){
      block('#793e47',x,0,6,520)
      for(let y=0;y<520;y+=77)block('#301e39',x+10,y+10,63,63)
    }
    const x=backdrop.sunX
    block('#d99760',x-86,0,172,520);block('#427399',x-80,0,160,520)
    disc(cream,x+34,63,28)
    for(let j=0;j<160;j++)disc('#f3fbff',x+int(-77,77),int(0,520),int(1,3))
    block(dark,x-4,0,8,520)
  }
  for(const {y} of rows)plank(y+(id==='library'?22:29),id==='glasshouse'?'#6ea98a':'#cb865a',id==='glasshouse'?'#265661':'#502b3d')
}

