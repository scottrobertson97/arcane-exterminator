import { player } from '../state/gameState.js'

export const evolutionDefs = [
  {
    id: 'inferno_salvo',
    weaponId: 'bullets',
    passiveId: 'might',
    name: 'Inferno Salvo',
    desc: 'Fire three piercing phoenixes per shot with +50% damage and +25% fire rate.',
    apply: () => {
      player.damage *= 1.5
      player.fireRate *= 1.25
    },
  },
  {
    id: 'glacial_crown',
    weaponId: 'frost',
    passiveId: 'projectile_speed',
    name: 'Glacial Crown',
    desc: 'Launch two extra shards with +60% damage, +3 pierce and a longer slow.',
    apply: () => {
      player.frostDamage *= 1.6
      player.frostShots += 2
      player.frostPierce += 3
    },
  },
  {
    id: 'blade_tempest',
    weaponId: 'blades',
    passiveId: 'area',
    name: 'Blade Tempest',
    desc: 'Add two blades, widen and accelerate their orbit, and deal 60% more damage.',
    apply: () => {
      player.bladeDamage *= 1.6
      player.bladeCount += 2
      player.bladeSpeed += 0.6
      player.bladeSize += 6
      player.bladeRadius += 18
    },
  },
  {
    id: 'star_aegis',
    weaponId: 'nova',
    passiveId: 'vitality',
    name: 'Star Aegis',
    desc: 'Wider novas heal up to 5 HP on hit, deal 60% more damage and recharge 20% sooner.',
    apply: () => {
      player.novaDamage *= 1.6
      player.novaRadius += 25
      player.novaCooldown *= 0.8
    },
  },
  {
    id: 'tempest_lattice',
    weaponId: 'chain',
    passiveId: 'cooldown',
    name: 'Tempest Lattice',
    desc: 'Strike three extra targets with +60% damage, +60 range and 20% less cooldown.',
    apply: () => {
      player.chainDamage *= 1.6
      player.chainCount += 3
      player.chainRange += 60
      player.chainCooldown *= 0.8
    },
  },
  {
    id: 'singularity',
    weaponId: 'vortex',
    passiveId: 'magnet',
    name: 'Singularity',
    desc: 'Pull enemies into a wider, longer black hole with +80% damage and +35% pull.',
    apply: () => {
      player.vortexDps *= 1.8
      player.vortexRadius += 40
      player.vortexDuration += 1.2
      player.vortexPull *= 1.35
      player.vortexCooldown *= 0.8
    },
  },
]
