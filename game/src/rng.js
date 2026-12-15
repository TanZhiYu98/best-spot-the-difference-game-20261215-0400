export function createRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let word = Math.imul(seed ^ (seed >>> 15),seed | 1)
    word ^= word + Math.imul(word ^ (word >>> 7),word | 61)
    return ((word ^ (word >>> 14)) >>> 0) / 4294967296
  }
}
export function hashSeed(...parts) {
  let value = 2166136261
  for (const ch of parts.join('|')) value = Math.imul(value ^ ch.charCodeAt(0),16777619)
  return value >>> 0
}
export const randInt = (rng,lo,hi) => lo + Math.floor(rng()*(hi-lo+1))
export const pick = (rng,list) => list[randInt(rng,0,list.length-1)]
export function shuffle(rng,list) {
  const copy = list.slice()
  for (let end=copy.length-1;end>0;end--) {
    const j = randInt(rng,0,end)
    ;[copy[j],copy[end]] = [copy[end],copy[j]]
  }
  return copy
}
