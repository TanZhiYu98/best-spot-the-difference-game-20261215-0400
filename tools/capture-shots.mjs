import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {openPage,withBrowser} from './cdp-browser.mjs'

function checkState(name,s){
  switch(name){
    case '1-hunt.jpg':
      return s.sceneId==='S4-2' && s.found.length===6 && s.remaining===4 && s.misses===1 &&
        s.hints.active.level===1 && s.combo>=3 && s.timeLeft===58 && s.cursor.panel==='right'
    case '2-sets.jpg':
      return s.screen==='setmap' && s.stars.slice(0,19).every(Boolean) && s.stars.slice(19).every(x=>!x)
    case '3-deep.jpg':
      return s.sceneId==='S6-4' && s.remaining===3 && s.found.length===9 && s.loupe.on && s.timeLeft===12 && s.misses===2
    case '4-clear.jpg':
      return s.sceneId==='S5-3' && s.screen==='clear' && s.found.length===11 && s.stars===3 &&
        s.score>0 && s.next==='Night Aquarium · Scene 4'
  }
}
function verifyJpeg(bytes){
  assert.equal(bytes.readUInt16BE(0),0xffd8)
  assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9)
  assert.ok(bytes.length<=256*1024)
  for(let j=2;j<bytes.length;j+=2+bytes.readUInt16BE(j+2)){
    if(bytes.readUInt16BE(j)===0xffc0){
      assert.equal(bytes.readUInt16BE(j+5),800)
      assert.equal(bytes.readUInt16BE(j+7),1280)
      return
    }
  }
  throw Error('No baseline JPEG frame')
}
mkdirSync('screenshots',{recursive:true})
await withBrowser(8092,async root=>{
  for(const {name,query} of JSON.parse(readFileSync('shots.json'))){
    const page=await openPage(root+query)
    await page.waitFor('window.__shotReady===true',10000)
    const state=JSON.parse(await page.evaluate('render_game_to_text()'))
    assert.ok(checkState(name,state),JSON.stringify(state))
    let bytes,q
    for(q=90;q>=55;q-=5){
      bytes=await page.screenshotJpeg(q)
      if(bytes.length<=250*1024)break
    }
    await page.close()
    assert.ok(q>=55)
    verifyJpeg(bytes)
    writeFileSync('screenshots/'+name,bytes)
    console.log(name,bytes.length,'bytes 1280×800 q'+q,state.screen,state.remaining??'',state.timeLeft??'')
  }
})
const files=readdirSync('screenshots')
assert.equal(files.length,4)
for(const name of files)verifyJpeg(readFileSync('screenshots/'+name))
