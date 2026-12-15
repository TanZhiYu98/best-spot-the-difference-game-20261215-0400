export const VIEW = { w:1280, h:800 }
export const PANEL = { w:616, h:520, leftX:16, rightX:648, y:84 }
export const SCENES_PER_SET = 6
const edits = 'remove recolor mirror scale count pattern shift add variant'.split(' ')
export const SET_TIERS = [
  ['market','Tidepool Market',90,600,.060,150,4],
  ['glasshouse','Glasshouse',70,450,.050,150,5],
  ['clockwork',"Clockmaker's Bench",55,350,.040,160,6],
  ['rooftop','Rooftop Washing Lines',45,260,.035,170,8],
  ['aquarium','Night Aquarium',35,200,.030,180,9],
  ['library','Snowbound Library',28,150,.025,190,9]
].map(([id,name,hueMinDeg,minAreaPx,maxAreaFrac,timeLimitS,n],i)=>({
  id,name,hueMinDeg,minAreaPx,maxAreaFrac,timeLimitS,diffs:7+i,props:18+6*i,kinds:edits.slice(0,n)
}))
export const TIMING = {
  missPenaltyS:5, spamMisses:3, spamWindowS:2, lockoutS:1.5,
  hintsPerScene:3, hintCostS:10, hintCooldownS:8, hintShowS:4, hintRepeatWindowS:15,
  comboWindowS:6, loupeDrainMult:1.5, timeAttackStartS:90, timeAttackFindBonusS:4,
  ringDrawS:.24, step:1/60
}
export const SCORING = { find:100, comboMult:[1,1,2,3], timeBonusPerS:10, missPenalty:25, hintPenalty:50 }
