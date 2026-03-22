/**
 * Block type registry
 */

export const BlockType = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  WOOD: 4,
  LEAVES: 5,
  SAND: 6,
  WATER: 7,
  COBBLESTONE: 8,
  PLANK: 9,
  SNOW: 10,
  BEDROCK: 11,
}

export const BlockDefs = {
  [BlockType.AIR]:         { name: 'Air',         solid: false, transparent: true },
  [BlockType.GRASS]:       { name: 'Grass',       solid: true,  transparent: false, top: 0x6abf4b, side: 0x8B6914, bottom: 0x6B4400 },
  [BlockType.DIRT]:        { name: 'Dirt',         solid: true,  transparent: false, top: 0x8B6914, side: 0x7a5c10, bottom: 0x6B4400 },
  [BlockType.STONE]:       { name: 'Stone',        solid: true,  transparent: false, top: 0x8a8a8a, side: 0x808080, bottom: 0x727272 },
  [BlockType.WOOD]:        { name: 'Wood',         solid: true,  transparent: false, top: 0xA0714B, side: 0x6B4226, bottom: 0xA0714B },
  [BlockType.LEAVES]:      { name: 'Leaves',       solid: true,  transparent: false, top: 0x3a9e3a, side: 0x2d8b2d, bottom: 0x258025 },
  [BlockType.SAND]:        { name: 'Sand',         solid: true,  transparent: false, top: 0xE8D68C, side: 0xD4B96A, bottom: 0xC4A958 },
  [BlockType.WATER]:       { name: 'Water',        solid: false, transparent: true,  top: 0x3399FF, side: 0x2277DD, bottom: 0x1155BB },
  [BlockType.COBBLESTONE]: { name: 'Cobblestone',  solid: true,  transparent: false, top: 0x7a7a7a, side: 0x686868, bottom: 0x585858 },
  [BlockType.PLANK]:       { name: 'Plank',        solid: true,  transparent: false, top: 0xBC9458, side: 0xAA8040, bottom: 0x997030 },
  [BlockType.SNOW]:        { name: 'Snow',         solid: true,  transparent: false, top: 0xf0f0f0, side: 0xe0e0e0, bottom: 0xd0d0d0 },
  [BlockType.BEDROCK]:     { name: 'Bedrock',      solid: true,  transparent: false, top: 0x444444, side: 0x3a3a3a, bottom: 0x333333 },
}

// Blocks available in the hotbar
export const HOTBAR = [
  BlockType.GRASS,
  BlockType.DIRT,
  BlockType.STONE,
  BlockType.WOOD,
  BlockType.LEAVES,
  BlockType.SAND,
  BlockType.COBBLESTONE,
  BlockType.PLANK,
  BlockType.SNOW,
]

export function isBlockSolid(type) {
  const def = BlockDefs[type]
  return def ? def.solid : false
}

export function isBlockTransparent(type) {
  if (type === null || type === undefined) return true
  const def = BlockDefs[type]
  return def ? def.transparent : true
}
