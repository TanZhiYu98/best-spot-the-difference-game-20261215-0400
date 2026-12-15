import {openPage,withBrowser} from './cdp-browser.mjs'

await withBrowser(8091,async root=>{
  const page=await openPage(root+'?audit=all')
  await page.waitFor('!!window.__auditResult',60000)
  const results=await page.evaluate('window.__auditResult')
  await page.close()
  const failures=[]
  let count=0,outside=0,smallest=Infinity,contrast=Infinity,worst=0
  for(const {id,min,checks,changedOutside,deterministic} of results){
    if(changedOutside)failures.push(id+' P2 outside '+changedOutside)
    outside+=changedOutside
    if(!deterministic)failures.push(id+' P5 non-deterministic')
    for(const d of checks){
      const {region:r,changedBBox:b,changedInRegion:n,meanDelta}=d
      const prefix=[id,d.id,d.kind,d.type].join(' ')+' '
      const x=b.x+b.w/2,y=b.y+b.h/2,ratio=r.w*r.h/(b.w*b.h)
      count++
      smallest=Math.min(smallest,n/min)
      contrast=Math.min(contrast,meanDelta)
      worst=Math.max(worst,ratio)
      if(n<.6*min)failures.push(prefix+'P1 changed '+n+' < '+.6*min)
      if(meanDelta<24)failures.push(prefix+'P3 meanDelta '+meanDelta.toFixed(2))
      if(x<r.x || x>r.x+r.w || y<r.y || y>r.y+r.h || ratio>4)
        failures.push(prefix+'P4 region/bbox '+ratio.toFixed(3))
      if(!d.selectable)failures.push(prefix+'not selectable on both sides')
    }
  }
  if(results.length!==48 || count!==456)throw Error('Incomplete audit')
  console.log(results.length,'puzzles,',count,'edits,',outside,'outside. Min area/tier minimum',smallest.toFixed(3),
    'min mean Δ',contrast.toFixed(2),'max region/bbox',worst.toFixed(3))
  if(failures.length){
    console.error(failures.join('\n'),failures.length,'failures')
    process.exitCode=1
  }else console.log('P1–P5 passed. Both panels selectable for every changed bounding box centre.')
})
