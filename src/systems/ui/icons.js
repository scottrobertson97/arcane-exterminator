const aliases = {
  blades: 'knife',
  max_hp: 'hp',
  damage: 'might',
  fire_rate: 'overclock',
  xp_gain: 'shards',
  'Heavy Rounds': 'heavy_rounds',
  Overclock: 'overclock',
  'Sprint Boots': 'sprint_boots',
  'Iron Heart': 'iron_heart',
  Railcast: 'railcast',
}

export function itemIcon(id) {
  const key = aliases[id] || id
  const icon = document.createElement('img')
  icon.className = 'item-icon'
  icon.alt = ''
  icon.src = key === 'knife' ? 'sprites/knife.png'
    : key === 'singularity' ? 'sprites/fx/singularity.png'
    : `sprites/icons/${key}.png`
  return icon
}
