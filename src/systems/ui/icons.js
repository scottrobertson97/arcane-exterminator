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
  icon.src = key === 'knife' ? 'sprites/knife.png' : `sprites/icons/${key}.png`
  return icon
}

export function pairIcons(weapon, passive) {
  const ingredients = document.createElement('span')
  ingredients.className = 'ingredients'
  for (const item of [weapon, passive]) {
    const part = document.createElement('span')
    part.append(itemIcon(item.id), item.name)
    if (item === passive) ingredients.append(' + ')
    ingredients.append(part)
  }
  return ingredients
}
