function image(path) {
  const sprite = new Image()
  sprite.src = 'sprites/' + path
  return sprite
}

function spriteSet(folder, names) {
  return Object.fromEntries(names.map(name => [name, image(folder + name + '.png')]))
}

export const courtyard = image('scenes/world.webp')
export const playerSprite = image('wizard.png')
export const healthSprite = image('health.png')
export const relicSprite = image('chest.png')
export const bladeSprite = image('knife.png')

export const enemySpriteMap = {
  rat_small: image('rat_gray.png'),
  rat_big: image('rat_brown.png'),
  ...spriteSet('', ['ash_bat', 'ironback_beetle', 'hex_acolyte']),
}

export const guardians = {
  5: image('rat_king.png'),
  10: image('bat_queen.png'),
  15: image('molten_beetle.png'),
  20: image('lich_king.png'),
}

export const icons = spriteSet('icons/', [
  'might', 'cooldown', 'vitality', 'area', 'mines', 'solar',
  'bronze', 'silver', 'gold', 'crown', 'fast', 'tank', 'volatile', 'leech',
])

export const scenery = spriteSet('scenes/', ['brazier', 'ivy', 'candles', 'arch'])

export const sheets = spriteSet('animation/', ['wizard', 'rats', 'bat', 'fire', 'brazier'])

export const fx = spriteSet('fx/', [
  'fire', 'frost', 'inferno', 'hex', 'gem', 'overflow', 'star', 'blood',
  'pulse', 'nova', 'aegis', 'blast', 'vortex', 'singularity', 'lava', 'sigil',
  'glacial', 'tempest_blade', 'tempest',
])

export const music = new Audio('Glinting Gold.wav')
music.loop = true
music.volume = 0.5
