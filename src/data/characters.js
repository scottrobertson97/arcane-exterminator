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
]

export function getCharacter(id) {
  return characters.find(hero => hero.id === id) || characters[0]
}
