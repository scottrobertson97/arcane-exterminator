export const characters = [
  {
    id: 'pip', sprite: 'wizard', name: 'Pip', role: 'Ember Mage',
    weapon: 'bullets', health: 100, speed: 180,
    description: 'Pip learned fire magic lighting streetlamps. Now he fires at the nearest threat.',
  },
  {
    id: 'eira', sprite: 'eira', name: 'Eira', role: 'Frost Ranger',
    weapon: 'frost', health: 90, speed: 195, multiply: { speed: 1.2 },
    description: 'Eira scouts the frozen passes. Her ice shards pierce enemies and slow the chase.',
  },
  {
    id: 'brann', sprite: 'brann', name: 'Brann', role: 'Iron Vanguard',
    weapon: 'blades', health: 145, speed: 155, multiply: { damage: 1.15 },
    description: 'Brann holds the gate. His blades cut down anything that comes within tusk’s reach.',
  },
  {
    id: 'zeph', sprite: 'zeph', name: 'Zeph', role: 'Storm Monk',
    weapon: 'chain', health: 80, speed: 215, multiply: { cooldown: 0.85 },
    description: 'Zeph stole a spark from the temple bell. His lightning leaps from foe to foe.',
  },
  {
    id: 'rook', sprite: 'rat_king', name: 'Rook', role: 'Sewer Prince', gate: 'rat_king',
    weapon: 'familiar', health: 120, speed: 180, multiply: { pickup: 1.4 }, add: { recovery: 0.5 },
    description: 'The exiled prince raised a dragon to win back his throne.',
  },
  {
    id: 'nyx', sprite: 'bat_queen', name: 'Nyx', role: 'Night Duchess', gate: 'bat_queen',
    weapon: 'lance', health: 90, speed: 205, add: { critChance: 0.12 },
    description: 'A former court assassin who feeds on critical strikes.',
  },
]

export function getCharacter(id) {
  return characters.find(hero => hero.id === id) || characters[0]
}
