import { SET_TIERS } from './config.js'

export const THEMES = [
  ['fish shell basket jar lemon price-flag',[105,270,435],'shelf'],
  ['potted-plant watering-can seed-packet butterfly tulip trowel',[78,200,322,444],'shelf'],
  ['wall-clock gear pocket-watch spring screwdriver desk-lamp',[68,160,252,344,444],'shelf'],
  ['shirt sock pigeon antenna clothes-peg chimney-pot',[86,155,230,300,375,451],'line'],
  ['angelfish jellyfish coral bubbles starfish anchor',[56,124,192,260,328,396,464],'free'],
  ['book-stack candle globe mug owl scroll',[68,145,222,299,376,453],'shelf']
].map(([types,rows,kind],i)=>({
  id:SET_TIERS[i].id,name:SET_TIERS[i].name,kit:types.split(' '),
  slotRows:rows.map((y,j)=>({y,h:60,x0:8,x1:608,kind:i===3 && j%2?'floor':kind}))
}))
