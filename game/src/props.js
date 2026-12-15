export const PROP_TYPES = Object.fromEntries([
  ['fish','m'],['shell','s'],['basket','c'],['jar','p'],['lemon','ms'],['price-flag','m'],
  ['potted-plant','c'],['watering-can','m'],['seed-packet','p'],['butterfly',''],['tulip','s'],['trowel','m'],
  ['wall-clock','vp'],['gear','c'],['pocket-watch','m'],['spring','c'],['screwdriver','m'],['desk-lamp','m'],
  ['shirt','pc'],['sock','mp'],['pigeon','m'],['antenna','c'],['clothes-peg','s'],['chimney-pot','p'],
  ['angelfish','mp'],['jellyfish','c'],['coral','mc'],['bubbles','cs'],['starfish','v'],['anchor',''],
  ['book-stack','cp'],['candle','s'],['globe','v'],['mug','mp'],['owl','v'],['scroll','m']
].map(([type,flags])=>{
  const small=flags.includes('s'), w=small?40:44
  return [type,{w,h:w,small,asymmetric:flags.includes('m'),patternable:flags.includes('p'),
    countRange:flags.includes('c')?[3,6]:null,variants:flags.includes('v')?2:1,draw:drawProp}]
}))

function drawProp(c,p) {
  const {ink:i,accent:a='#fff1ca',count:n,variant:v}=p
  const k='#252941', gold='#ffbd50', leaf='#29856e', red='#ef6657', white='#fff8e7'
  c.lineJoin=c.lineCap='round'
  function finish(fill,stroke=k,width=1.65) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function path(pts,fill,stroke,width){
    c.beginPath()
    c.moveTo(pts[0],pts[1])
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
    if(fill)c.closePath()
    finish(fill,stroke,width)
  }
  const poly=(color,...pts)=>path(pts,color)
  const line=(color,width,...pts)=>path(pts,null,color,width)
  function oval(x,y,w,h,color,stroke){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(color,stroke)
  }
  const dot=(x,y,r,color)=>oval(x,y,r,r,color,null)
  function bar(x,y,w,h,color,r=2,stroke){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(color,stroke)
  }
  function eye(x,y) {
    oval(x,y,3.6,4,white)
    dot(x+1,y,2.1,k);dot(x+.4,y-1, .75,white)
  }
  function repeat(times,fn){
    for(let j=0;j<times;j++)fn(j/(times-1),j)
  }
  function rays(number,outer,inner,angle){
    const pts=[]
    for(let j=0;j<number*2;j++){
      const t=Math.PI*j/number+angle, r=j%2?inner:outer
      pts.push(Math.cos(t)*r,Math.sin(t)*r)
    }
    return pts
  }
  function print(x=0,y=0,w=13,h=14){
    if(p.pattern==='stripes')repeat(4,t=>line(a,3,x-w,y-h+2*h*t,x+w,y-h+2*h*t))
    if(p.pattern==='dots')repeat(4,t=>repeat(3,u=>dot(x-w+w*2*u,y-h+2*h*t,2.25,a)))
  }
  const shadow='#00000038'
  if(['shirt','scroll','seed-packet','book-stack'].includes(p.type)){
    bar(-10,-13,27,37,shadow,4,null)
  }else if(p.type==='sock'||p.type==='clothes-peg'){
    bar(-10,-15,17,38,shadow,4,null)
  }else oval(3,16,16,5,shadow,null)
  switch(p.type){
    case 'fish':
      poly(i,-8,0,-20,-13,-18,0,-20,13)
      poly(gold,-7,-8,-3,-17,8,-10,7,9,-6,15)
      oval(3,0,17,12,i);oval(-3,2,6,3,a);eye(11,-3)
      line(k,1.5,12,5,16,6,18,4)
      break
    case 'shell':
      poly(i,-7,15,-19,-2,-15,-11,-8,-11,-4,-17,5,-17,9,-12,16,-10,19,0,7,15)
      for(const x of [-14,-7,0,7,14])line(a,2,x*.28,10,x,-8+(Math.abs(x)-7)*.6)
      bar(-8,11,16,6,gold)
      break
    case 'basket':
      oval(0,-3,14,15,gold);oval(0,-3,10,12,a)
      for(const x of [-11,0,11])oval(x,-5,6,7,x?red:leaf)
      poly(i,-18,-2,18,-2,14,17,-14,17)
      repeat(n,t=>line(a,3,t*28-14,1,t*22-11,14))
      bar(-20,-5,40,6,gold)
      break
    case 'jar':
      bar(-16,-14,32,33,i,8);print(0,3,12,11)
      bar(-14,-20,28,7,gold);bar(-10,-4,20,13,a)
      poly(red,0,-2,5,2,0,7,-5,2)
      break
    case 'lemon':
      poly(leaf,-4,-6,8,-18,19,-17,14,-8,1,-5)
      poly(i,-19,7,-14,-6,2,-11,16,-6,19,2,12,13,-5,16,-15,12)
      line(a,3,-11,1,-7,-3,0,-5);dot(10,6,1.4,k)
      break
    case 'price-flag':
      bar(-19,-20,4,40,gold);poly(i,-15,-20,20,-20,13,-5,20,11,-15,11)
      oval(0,-5,8,8,a);line(k,2,-3,-3,3,-7)
      break
    case 'potted-plant':
      repeat(n,t=>{
        const x=t*30-15,y=-14+Math.abs(x)*.65
        line(k,2,0,6,x,y);oval(x,y,5,6,t>.5?leaf:i)
      })
      poly(i,-14,3,14,3,10,19,-10,19);bar(-16,0,32,6,gold)
      repeat(n,t=>line(a,2.7,-10+20*t,8,-8+16*t,16))
      break
    case 'watering-can':
      oval(-13,1,8,11,i);oval(-13,1,5,7,a)
      poly(i,-12,-8,6,-8,8,3,17,-13,21,-11,9,17,-12,17)
      line(k,4,14,-15,21,-10);bar(-14,-11,22,5,gold);oval(-3,5,6,6,a)
      break
    case 'seed-packet':
      bar(-16,-20,32,40,i);print();bar(-16,-20,32,6,gold)
      line(leaf,4,0,12,0,-3);oval(0,-2,8,8,a);dot(0,-2,4,red)
      break
    case 'butterfly':
      for(const s of [-1,1]){
        oval(s*10,9,8,9,i);oval(s*11,-6,10,12,i)
        dot(s*13,-9,5,a);dot(s*10,9,3,gold);line(k,2,0,0,s*5,-19)
      }
      oval(0,1,3,12,k)
      break
    case 'tulip':
      line(leaf,4,0,0,0,19);poly(leaf,0,19,-16,12,-18,3,-7,6,0,14,16,2,13,13)
      poly(i,-14,-18,-6,-12,0,-19,6,-12,14,-18,12,-3,4,3,-6,3,-13,-4)
      line(a,2,-9,-8,-7,-4,-4,-2)
      break
    case 'trowel':
    case 'screwdriver':
      line(k,7,-15,15,12,-12);line(a,4,-15,15,12,-12)
      if(p.type==='trowel')poly(i,-20,20,-18,4,-11,-4,4,10,-4,18)
      else poly(a,-20,20,-17,10,-10,16)
      poly(i,-2,-6,12,-20,20,-12,6,2)
      line(a,2,6,-7,13,-14)
      break
    case 'wall-clock':
    case 'pocket-watch': {
      const chain=p.type==='pocket-watch'
      if(chain)line(k,4,-4,-9,0,-19,16,-18,19,-8,13,16,20,19)
      const x=chain?-5:0, r=chain?15:20
      oval(x,1,r,r,i);oval(x,1,r-5,r-5,a)
      if(!chain && p.pattern!=='plain'){
        repeat(13,t=>{
          const x=Math.cos(t*2*Math.PI),y=Math.sin(t*2*Math.PI)
          if(p.pattern==='dots')dot(x*15,1+y*15,3,k)
          else line(k,3,10*x,1+10*y,18*x,1+18*y)
        })
      }
      line(k,3,x-7,-4,x,1,x+(v?-4:4),v?9:-9)
      dot(x,1,2.3,red)
      break
    }
    case 'gear':
      poly(i,...rays(n*2,21,14,0))
      oval(0,0,10,10,gold);oval(0,0,5,5,k)
      break
    case 'spring':
      repeat(n,t=>oval(0,-14+t*28,16,6,i))
      line(a,2,-10,15,-10,-14)
      break
    case 'desk-lamp':
      line(k,6,-7,16,-16,-2,2,-14)
      oval(-16,-2,4,4,gold);bar(-19,14,28,6,i)
      oval(11,0,7,7,gold);poly(i,-3,-4,0,-17,10,-20,21,-7,19,-2)
      break
    case 'shirt':
      poly(i,-20,-13,-9,-19,10,-19,21,-12,18,-2,13,-4,14,20,-14,20,-13,-4,-18,-2)
      if(p.pattern==='stripes')repeat(n,t=>line(a,3,-12,-9+t*25,12,-9+t*25))
      else print(0,3,10,12)
      for(const s of [-1,1]){
        if(p.pattern==='stripes')line(a,3,14*s,-10,18*s,-8)
        if(p.pattern==='dots')dot(16*s,-12,2.5,a)
      }
      poly(a,-8,-19,8,-19,4,-13,-4,-13)
      line(k,1,-12,17,12,17)
      break
    case 'sock':
      poly(i,-14,-19,5,-19,5,3,16,5,20,12,16,19,-7,19,-14,14)
      print(-5,-1,6,13);bar(-16,-20,23,7,a)
      poly(gold,12,5,18,6,21,13,16,19,12,19)
      break
    case 'pigeon':
      line(k,2,-5,10,-5,18,-1,18,1,12,3,18,8,18)
      poly(i,-12,12,-21,2,-4,6,0,-13,9,-20,17,-10,13,9,4,16)
      poly(gold,14,-12,21,-7,14,-5);eye(9,-10)
      poly(a,-17,6,-5,-2,7,2,2,8,-8,10)
      line(k,2,-9,3,-6,8,-2,2,1,7)
      break
    case 'antenna':
      line(k,4,0,-20,0,20)
      repeat(n,t=>{
        const y=-18+31*t+(n%2?2:-1)
        line(k,5,-18,y,18,y+3)
        line(i,3,-18,y,18,y+3)
        dot(-18,y,2.4,a)
      })
      bar(-7,16,14,5,k)
      break
    case 'clothes-peg':
      poly(i,-11,-18,0,-20,10,18,2,19,-3,10,-6,19,-13,18)
      oval(-3,0,5,5,gold);dot(-3,0,2,k)
      break
    case 'chimney-pot':
      bar(-15,-16,30,35,i);print(0,3,11,12)
      bar(-19,-20,38,8,a);bar(-18,14,36,6,k)
      line(k,1.5,-14,1,14,1,4,1,4,13)
      break
    case 'angelfish':
      poly(i,-19,-13,-8,-8,9,-21,8,-12,20,0,8,12,9,21,-8,8,-19,13)
      print(-3,0,9,8)
      for(const s of [-1,1]){
        if(p.pattern==='dots'){
          dot(6,14*s,2.4,a);dot(-16,9*s,2.3,a);dot(15,2*s,2,a)
        }
        if(p.pattern==='stripes'){
          line(a,3,-16,10*s,-16,3*s);line(a,3,6,15*s,4,8*s);line(a,3,15,3*s,15,0)
        }
      }
      eye(11,-2);poly(gold,-10,-4,0,0,-10,5)
      break
    case 'jellyfish':
      repeat(n,t=>line(i,4,-15+30*t,-2,-12+t*30,8,-16+30*t,18))
      oval(0,-6,19,13,i);bar(-20,-5,40,7,a,3)
      dot(-6,-9,2,k);dot(6,-9,2,k)
      break
    case 'coral':
      line(i,7,-4,17,0,-15)
      repeat(n,(t,j)=>{
        const x=j%2?16:-16
        line(i,6,-2,15-19*t,x,9-t*20,x+1,-17*t)
      })
      oval(-4,16,11,4,a)
      break
    case 'bubbles':
      repeat(n,(t,j)=>{
        const x=j%2?9:-9, y=t*26-13
        oval(x,y,6,6,i,white);dot(x-2,y-2,2,white)
      })
      break
    case 'starfish':
      poly(i,...rays(5-v,21,10,v?.22:-1.5))
      for(let j=0;j<10;j+=2)dot(rays(5,8,6,0)[j],rays(5,8,6,0)[j+1],2,a)
      break
    case 'anchor':
      oval(0,-14,6,6,a);line(i,5,0,-8,0,17,-15,9,-18,2)
      line(i,5,0,17,15,9,18,2);line(gold,5,-12,-5,12,-5)
      break
    case 'book-stack':
      repeat(n,(t,j)=>{
        const x=j%2?-19:-15
        bar(x,-19+32*t,34,7,j%2?i:gold)
        line(k,2,x+6,-18+32*t,x+6,-13+32*t)
        if(p.pattern==='stripes')line(white,3,x+2,-16+t*32,x+31,-16+t*32)
        if(p.pattern==='dots')repeat(5,u=>dot(x+3+28*u,-16+t*32,2,white))
      })
      break
    case 'candle':
      bar(-9,-5,18,22,i);poly(gold,0,-20,5,-12,1,-6,-6,-9)
      line(a,3,-7,-2,5,-2,5,5);oval(0,16,16,4,gold)
      break
    case 'globe':
      bar(-12,15,24,6,gold);line(k,4,0,2,0,16)
      oval(0,-3,17,17,i)
      if(v)poly(a,-16,-8,-4,-19,2,-5,-2,12,-11,7)
      else poly(a,16,-8,4,-19,-2,-5,2,12,11,7)
      line(gold,2,-17,3,17,-9)
      break
    case 'mug':
      oval(10,0,11,12,i);oval(10,0,7,7,a)
      bar(-18,-15,29,34,i,7);print(-4,1,10,12)
      oval(-4,-14,14,5,a);oval(-4,-13,10,3,k)
      break
    case 'owl':
      poly(i,-18,-20,-6,-14,7,-14,18,-20,17,8,10,18,-10,18,-17,9)
      for(const s of [-1,1]){
        oval(s*8,-5,8,9,a)
        if(v)line(k,3,s*8-4,-6,s*8,-3,s*8+4,-6)
        else eye(s*8,-5)
        if(v)poly(a,17*s,-14,6*s,-18,10*s,-11,18*s,-6)
        poly(v?a:gold,16*s,1,(v?10:20)*s,6,12*s,15,8*s,11)
        line(gold,4,s*8-3,18,s*8+3,18)
      }
      poly(gold,-4,2,4,2,0,8)
      break
    case 'scroll':
      poly(a,-18,-18,12,-18,18,17,-12,17)
      bar(-20,-20,34,7,i);bar(-15,13,35,7,i)
      repeat(3,t=>line(k,1.6,-8,-8+12*t,7,-8+t*12))
      oval(9,6,7,7,red)
  }
}
