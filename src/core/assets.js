import { characters } from '../data/characters.js'

function image(path) {
  const sprite = new Image()
  sprite.src = 'sprites/' + path
  return sprite
}

function spriteSet(folder, names) {
  return Object.fromEntries([...new Set(names)].map(name => [name, image(folder + name + '.png')]))
}

export const maps = Object.fromEntries(['woods', 'ice', 'depths', 'abyss'].map(id =>
  [id, image('scenes/' + id + '.webp')]))
export const courtyard = image('scenes/world.webp')
const playerKeys = characters.map(hero => hero.sprite)
export const playerSprites = spriteSet('', playerKeys)
export const healthSprite = image('health.png')
export const relicSprite = image('chest.png')
export const bladeSprite = image('knife.png')

export const guardianKeys = {
  5: 'rat_king',
  10: 'bat_queen',
  15: 'molten_beetle',
  20: 'lich_king',
}

const enemySheets = ['ironback_beetle', 'hex_acolyte', ...Object.values(guardianKeys)]

export const enemySpriteMap = {
  rat_small: image('rat_gray.png'),
  rat_big: image('rat_brown.png'),
  ...spriteSet('', ['ash_bat', ...enemySheets, 'treant', 'golem', 'imp', 'watcher', 'goblin', 'skeleton', 'stag', 'bear', 'titan']),
}

export const icons = spriteSet('icons/', [
  ...'scythe familiar lance hammer poison bone bible rift reaper dragon impaler worldbreaker plague cyclone judgment eternity thunder meteor hellmine wildfire eclipse vacuum stop nuke frenzy'.split(' '),
  'might', 'cooldown', 'vitality', 'area', 'mines', 'solar',
  'bronze', 'silver', 'gold', 'crown', 'fast', 'tank', 'volatile', 'leech',
])

export const scenery = spriteSet('scenes/', ['brazier', 'ivy', 'candles', 'arch'])

export const sheets = spriteSet('animation/', [
  ...playerKeys, 'rats', 'bat', 'fire', 'brazier', ...enemySheets,
])

export const fx = spriteSet('fx/', [
  'fire', 'frost', 'inferno', 'hex', 'gem', 'overflow', 'star', 'blood',
  'pulse', 'nova', 'aegis', 'blast', 'vortex', 'singularity', 'lava', 'sigil',
  'glacial', 'tempest_blade', 'tempest',
])

export const music = new Audio('Glinting Gold.wav')
music.loop = true
music.volume = 0.5
