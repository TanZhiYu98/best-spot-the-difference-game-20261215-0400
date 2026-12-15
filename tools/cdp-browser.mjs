import {spawn,spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {once} from 'node:events'

export function findChrome(){
  if(process.env.CHROME_PATH)return process.env.CHROME_PATH
  const root=join(homedir(),'.cache/ms-playwright')
  const cached=['chromium-1255/chrome-linux64/chrome','chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell']
  for(const path of cached)if(existsSync(join(root,path)))return join(root,path)
  for(const name of ['google-chrome','chromium','chromium-browser']){
    if(!spawnSync('which',[name]).status)return name
  }
  if(existsSync(root))for(const folder of readdirSync(root).filter(f=>f.startsWith('chromium-'))){
    for(const name of ['chrome-linux/chrome','chrome-linux64/chrome']){
      const file=join(root,folder,name)
      if(existsSync(file))return file
    }
  }
  throw Error('Set CHROME_PATH to a Chromium executable')
}
let origin
export async function launchChrome({port=9225}={}){
  const profile=mkdtempSync(join(tmpdir(),'paper-chrome-'))
  const proc=spawn(findChrome(),['--headless=new','--no-sandbox','--hide-scrollbars','--disable-dev-shm-usage',
    '--force-device-scale-factor=1','--disable-background-networking','--window-size=1280,800',
    '--remote-debugging-port='+port,'--user-data-dir='+profile],{stdio:'ignore'})
  proc.once('exit',()=>rmSync(profile,{recursive:true,force:true,maxRetries:4}))
  origin='http://127.0.0.1:'+port
  for(let i=0;i<100 && proc.exitCode===null;i++){
    try{
      const info=await (await fetch(origin+'/json/version')).json()
      return {proc,wsUrl:info.webSocketDebuggerUrl}
    }catch{await sleep(60)}
  }
  proc.kill()
  throw Error('Cannot start Chromium')
}
export async function openPage(url){
  const target=await (await fetch(origin+'/json/new?about:blank',{method:'PUT'})).json()
  const socket=new WebSocket(target.webSocketDebuggerUrl)
  await once(socket,'open')
  const pending=new Map()
  let serial=0,error
  socket.onmessage=e=>{
    const reply=JSON.parse(e.data)
    if(reply.method==='Runtime.exceptionThrown')error=reply.params.exceptionDetails.exception?.description
    const callback=pending.get(reply.id)
    if(callback){pending.delete(reply.id);callback(reply)}
  }
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial
      pending.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result))
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  async function evaluate(expression){
    const reply=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
    if(reply.exceptionDetails)throw Error(reply.exceptionDetails.exception?.description)
    return reply.result.value
  }
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
  await send('Page.navigate',{url})
  return {send,evaluate,
    async waitFor(expr,timeoutMs=10000){
      const end=Date.now()+timeoutMs
      do{
        if(error)throw Error(error)
        if(await evaluate(expr))return
        await sleep(60)
      }while(Date.now()<end)
      throw Error('Timeout waiting for '+expr)
    },
    async screenshotJpeg(quality){
      const expression="document.getElementById('game').toDataURL('image/jpeg',"+quality/100+").split(',')[1]"
      return Buffer.from(await evaluate(expression),'base64')
    },
    async close(){socket.close();await fetch(origin+'/json/close/'+target.id)}
  }
}
export async function withBrowser(port,run){
  const server=spawn(process.execPath,['serve.ts','--port',String(port)],{stdio:['ignore','pipe','inherit']})
  let chrome
  try{
    await once(server.stdout,'data')
    chrome=await launchChrome({port:port+1200})
    await run('http://127.0.0.1:'+port+'/')
  }finally{
    chrome?.proc.kill()
    server.kill()
  }
}
