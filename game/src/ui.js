export const colors={
  bench:'#26324F',line:'#3A4A70',paper:'#E9EEF2',ink:'#1B2033',gold:'#FFC93C',
  coral:'#FF6B5A',mint:'#5FD3B3',sky:'#9CC3FF',muted:'#C2D2ED',white:'#FFFFFF'
}
export function text(c,value,x,y,size,color=colors.white,align='left',weight=700,limit=1280) {
  c.font=weight+' '+size+'px "Avenir Next", "Segoe UI", "Ubuntu", "Helvetica Neue", sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
  c.fillText(String(value),x,y,Math.min(limit,c.measureText(String(value)).width+1))
}
function finish(c,fill,border,width) {
  if(fill){c.fillStyle=fill;c.fill()}
  if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
}
export function box(c,x,y,w,h,r,fill,border,width=2) {
  c.beginPath();c.roundRect(x,y,w,h,r);finish(c,fill,border,width)
}
export function circle(c,x,y,r,fill,border,width=2) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);finish(c,fill,border,width)
}
export function star(c,x,y,r,fill){
  c.beginPath()
  for(let j=0;j<10;j++){
    const angle=j*Math.PI/5, length=j%2?r*.51:r
    c.lineTo(x+Math.sin(angle)*length,y-Math.cos(angle)*length)
  }
  c.closePath();finish(c,fill,colors.ink,Math.max(1,r/16))
}
export function paperLogo(c,x,y,scale=1) {
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(const [j,color] of [colors.mint,colors.gold].entries()){
    c.save();c.translate(j*17,0);c.rotate(j?.14:-.18)
    box(c,-15,-20,30,40,4,color,colors.ink,2)
    circle(c,0,-2,8,null,colors.ink,3)
    c.beginPath();c.moveTo(5,4);c.lineTo(11,11);c.stroke()
    c.restore()
  }
  c.restore()
}
