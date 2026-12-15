export function createAudio() {
  let context,muted=false
  function unlock(){
    if(!window.AudioContext)return
    context??=new AudioContext()
    if(context.state==='suspended')context.resume()
  }
  for(const event of ['pointerdown','keydown'])window.addEventListener(event,unlock,{once:true})
  function play(name,{combo=0}={}) {
    if(!context || muted)return
    const base=660*1.122**Math.min(combo,3)
    const notes={find:[base,base*1.5],miss:[178,132],hint:[520,780,1040],
      clear:[523,659,784,1046,1319],tick:[440],locked:[145,125,105]}
    notes[name]?.forEach((f,j)=>{
      const tone=context.createOscillator(),gain=context.createGain(),t=context.currentTime+j*.078
      tone.frequency.value=f
      tone.type=f<200?'triangle':'sine'
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(name==='tick'?.035:.1,t+.012)
      gain.gain.exponentialRampToValueAtTime(.0001,t+.32)
      tone.connect(gain).connect(context.destination)
      tone.start(t);tone.stop(t+.34)
    })
  }
  return {play,setMuted(value){muted=value}}
}
