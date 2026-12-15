import test from 'node:test'
import assert from 'node:assert/strict'
import {CAMPAIGN,loadProgress,saveProgress,isUnlocked,recordResult} from '../game/src/campaign.js'
import {nextPuzzleSpec} from '../game/src/modes.js'

test('totals 36/342, unlock rules, recordResult keeps best',()=>{
  assert.deepEqual(CAMPAIGN,{sets:6,scenesPerSet:6,totalScenes:36,totalDifferences:342})
  const p=loadProgress()
  for(let j=0;j<6;j++){
    assert.ok(isUnlocked(p,0,j))
    assert.equal(isUnlocked(p,1,0),j>=4)
    assert.equal(isUnlocked(p,1,1),false)
    recordResult(p,0,j,{stars:2,timeS:30})
    recordResult(p,0,j,{stars:1,timeS:31})
    assert.equal(p.bestTime[j],30)
    assert.equal(p.stars[j],2)
  }
})
test('blocked and corrupt storage',()=>{
  const fresh=loadProgress()
  for(const raw of ['{','null','{"stars":true}']){
    assert.deepEqual(loadProgress({getItem:()=>raw}),fresh)
  }
  const blocked=new Proxy({},{get(){throw Error('blocked')}})
  assert.deepEqual(loadProgress(blocked),fresh)
  saveProgress(fresh,blocked)
})
test('time attack tier ramp and daily repeatability',()=>{
  for(let n=0;n<22;n++)
    assert.equal(nextPuzzleSpec('timeAttack',{runSeed:3,n}).tierIndex,Math.min(5,n>>1))
  const daily=date=>nextPuzzleSpec('daily',{yyyymmdd:date})
  assert.deepEqual(daily(20261215),daily(20261215))
  assert.notEqual(daily(20261215).seed,daily(20261216).seed)
})
