import { playSound } from '../../core/sound.js'
import { rollDamage } from './scaling.js'
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../config/constants.js'
import { clamp } from '../../core/utils.js'
import { entities, player, timers } from '../../state/gameState.js'
import { nearestEnemy } from './targeting.js'
import { hit as strike, burst } from './damage.js'

export function pulseShockwave(weapon) {
  if (weapon.evolution) burst(player, weapon.size * 1.45, weapon.damage * 0.55, weapon.name, 'pulse')
  entities.pulses.push({
    x: player.x,
    y: player.y,
    r: 0,
    max: weapon.size,
    life: 0.45,
    maxLife: 0.45,
    type: 'pulse',
  })

  for (const enemy of entities.enemies) {
    const dx = enemy.x - player.x
    const dy = enemy.y - player.y
    const dist = Math.hypot(dx, dy) || 1
    if (dist <= weapon.size) {
      strike(weapon, enemy)
      enemy.shockTimer = 1.2
      const falloff = 1 - dist / weapon.size
      const knock = weapon.knockback * Math.max(0.2, falloff)
      enemy.knockX += (dx / dist) * knock
      enemy.knockY += (dy / dist) * knock
    }
  }
}

export function novaShockwave(weapon) {
  const evolved = Boolean(weapon.evolution)
  entities.pulses.push({
    x: player.x,
    y: player.y,
    r: 0,
    max: weapon.size,
    life: 0.35,
    maxLife: 0.35,
    type: evolved ? 'aegis' : 'nova',
  })

  let hitCount = 0
  for (const enemy of entities.enemies) {
    const dx = enemy.x - player.x
    const dy = enemy.y - player.y
    const dist = Math.hypot(dx, dy) || 1
    if (dist <= weapon.size) {
      strike(weapon, enemy)
      hitCount += 1
      enemy.shockTimer = 0.6
      const falloff = 1 - dist / weapon.size
      const knock = weapon.knockback * Math.max(0.2, falloff)
      enemy.knockX += (dx / dist) * knock
      enemy.knockY += (dy / dist) * knock
    }
  }

  if (evolved && hitCount > 0) {
    const healing = Math.min(5, 1 + hitCount * 0.35)
    player.hp = Math.min(player.maxHp, player.hp + healing)
  }
}

export function chainLightning(weapon) {
  if (entities.enemies.length === 0) return

  const evolved = Boolean(weapon.evolution)
  const hit = []
  let current = nearestEnemy()
  if (!current) return

  entities.chainArcs.push({
    x1: player.x,
    y1: player.y,
    x2: current.x,
    y2: current.y,
    life: evolved ? 0.38 : 0.2,
    type: evolved ? 'tempest' : 'chain',
  })

  for (let i = 0; i < weapon.amount; i += 1) {
    if (!current) break
    strike(weapon, current)
    current.shockTimer = Math.max(current.shockTimer, 0.8)
    hit.push(current)

    if (i + 1 === weapon.amount) break
    const next = entities.enemies
      .filter(enemy => !hit.includes(enemy))
      .map(enemy => ({
        enemy,
        dist: Math.hypot(enemy.x - current.x, enemy.y - current.y),
      }))
      .filter(entry => entry.dist <= weapon.range)
      .sort((a, b) => a.dist - b.dist)[0]

    if (next) {
      entities.chainArcs.push({
        x1: current.x,
        y1: current.y,
        x2: next.enemy.x,
        y2: next.enemy.y,
        life: evolved ? 0.38 : 0.2,
        type: evolved ? 'tempest' : 'chain',
      })
    }

    current = next ? next.enemy : null
  }
}

export function deployArcMines(dt, weapon) {
  timers.mines -= dt
  if (timers.mines > 0) return
  const target = nearestEnemy()
  if (!target) return
  const aim = Math.atan2(target.y - player.y, target.x - player.x)
  for (let i = 0; i < weapon.amount; i++) {
    const angle = aim + (i - (weapon.amount - 1) / 2) * 0.65
    const distance = 72 + Math.random() * 24
    if (entities.mines.length >= weapon.maxActive) entities.mines.shift()
    entities.mines.push({
      x: clamp(player.x + Math.cos(angle) * distance, 20, WORLD_WIDTH - 20),
      y: clamp(player.y + Math.sin(angle) * distance, 20, WORLD_HEIGHT - 20),
      r: 11,
      radius: weapon.size,
      triggerRadius: Math.max(20, weapon.size * 0.45),
      weapon,
      armTimer: weapon.armTime,
      life: weapon.duration,
      maxLife: weapon.duration,
    })
  }
  playSound(weapon.id)
  timers.mines = weapon.cooldown
}

export function castGravityWell(dt, weapon) {
  timers.vortex -= dt
  if (timers.vortex > 0) return
  const target = nearestEnemy()
  if (!target) return
  // Spread additional wells across the pack. With one target, flank it.
  const targets = [target]
  while (targets.length < weapon.amount) {
    let best = null
    let separation = 0
    for (const enemy of entities.enemies) {
      const distance = Math.min(...targets.map(t => Math.hypot(t.x - enemy.x, t.y - enemy.y)))
      if (distance > separation) {
        best = enemy
        separation = distance
      }
    }
    if (best) targets.push(best)
    else {
      const offset = targets.length === 1 ? 0.6 : -0.6
      targets.push({ x: clamp(target.x + offset * weapon.size, 0, WORLD_WIDTH), y: target.y })
    }
  }
  for (const { x, y } of targets) {
    entities.vortexes.push({
      x, y, r: weapon.size,
      life: weapon.duration,
      maxLife: weapon.duration,
      dps: rollDamage(weapon), source: weapon, name: weapon.name,
      pull: weapon.pull,
      type: weapon.evolution ? 'singularity' : 'vortex',
    })
    entities.pulses.push({
      x, y, r: 0, max: Math.max(26, weapon.size * 0.35),
      life: 0.24, maxLife: 0.24, type: weapon.evolution ? 'singularity' : 'vortex',
    })
  }
  playSound(weapon.id)
  timers.vortex = weapon.cooldown
}
