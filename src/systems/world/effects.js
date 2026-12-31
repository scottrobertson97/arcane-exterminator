import { detonation } from './weaponEffects.js'
import { playSound } from '../../core/sound.js'
import { rollDamage } from '../combat/scaling.js'
import { entities, player, timers, state } from '../../state/gameState.js'
import { hit, inflict } from '../combat/damage.js'

export function updateParticles(dt) {
  for (let i = entities.particles.length - 1; i >= 0; i -= 1) {
    const p = entities.particles[i]
    p.life -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.r *= 0.96
    if (p.life <= 0 || p.r < 0.4) entities.particles.splice(i, 1)
  }
}

export function updatePulseEffects(dt) {
  for (let i = entities.pulses.length - 1; i >= 0; i -= 1) {
    const pulse = entities.pulses[i]
    pulse.life -= dt
    const t = 1 - pulse.life / pulse.maxLife
    pulse.r = pulse.max * Math.min(1, t)
    if (pulse.life <= 0) entities.pulses.splice(i, 1)
  }
}

export function updateChainArcs(dt) {
  for (let i = entities.chainArcs.length - 1; i >= 0; i -= 1) {
    const arc = entities.chainArcs[i]
    arc.life -= dt
    if (arc.life <= 0) entities.chainArcs.splice(i, 1)
  }
}

function detonateMine(mine) {
  detonation(mine.weapon, mine)
  playSound('boom')
  if (mine.weapon.evolution) entities.trails.push({
    x: mine.x, y: mine.y, r: mine.radius, dps: mine.weapon.damage * 0.45,
    source: mine.weapon, name: mine.weapon.name, life: 2, maxLife: 2,
  })
  entities.pulses.push({
    x: mine.x,
    y: mine.y,
    r: 0,
    max: mine.radius,
    life: 0.28,
    maxLife: 0.28,
    type: 'mine',
  })

  for (const enemy of entities.enemies) {
    const dx = enemy.x - mine.x
    const dy = enemy.y - mine.y
    const dist = Math.hypot(dx, dy) || 1
    if (dist > mine.radius + enemy.r) continue
    hit(mine.weapon, enemy)
    const falloff = 1 - Math.min(1, dist / mine.radius)
    const knock = mine.weapon.knockback * (0.3 + falloff * 0.7)
    enemy.knockX += (dx / dist) * knock
    enemy.knockY += (dy / dist) * knock
    enemy.shockTimer = Math.max(enemy.shockTimer, 0.35)
  }

  for (let p = 0; p < 10; p += 1) {
    entities.particles.push({
      x: mine.x,
      y: mine.y,
      vx: (Math.random() - 0.5) * 170,
      vy: (Math.random() - 0.5) * 170,
      r: 2 + Math.random() * 2.6,
      life: 0.35,
      color: 'fire',
    })
  }
}

export function updateMines(dt) {
  for (let i = entities.mines.length - 1; i >= 0; i -= 1) {
    const mine = entities.mines[i]
    mine.life -= dt
    if (mine.armTimer > 0) mine.armTimer -= dt

    let triggered = false
    if (mine.armTimer <= 0) {
      for (const enemy of entities.enemies) {
        const dx = enemy.x - mine.x
        const dy = enemy.y - mine.y
        if (Math.hypot(dx, dy) <= mine.triggerRadius + enemy.r) {
          triggered = true
          break
        }
      }
    }

    if (triggered) {
      detonateMine(mine)
      entities.mines.splice(i, 1)
      continue
    }

    if (mine.life <= 0) entities.mines.splice(i, 1)
  }
}

export function updateTrails(dt) {
  const trail = player.weapons.trail
  if (trail && player.isMoving) {
    timers.trail -= dt * (state.run.frenzy ? 2 : 1)
    while (timers.trail <= 0) {
      while (entities.trails.length >= trail.maxActive) {
        entities.trails.splice(0, 1)
      }

      playSound('trail', 0.07)
      entities.trails.push({
        x: player.x,
        y: player.y,
        r: trail.size,
        dps: rollDamage(trail), source: trail, name: trail.name,
        life: trail.duration,
        maxLife: trail.duration,
      })
      timers.trail += trail.cooldown
    }
  }

  for (let i = entities.trails.length - 1; i >= 0; i -= 1) {
    const patch = entities.trails[i]
    patch.life -= dt

    for (const enemy of entities.enemies) {
      const dx = enemy.x - patch.x
      const dy = enemy.y - patch.y
      if (Math.hypot(dx, dy) <= patch.r + enemy.r) {
        inflict(enemy, patch.dps * dt, patch.name, false, true, patch.source)
      }
    }

    if (patch.life <= 0) entities.trails.splice(i, 1)
  }
}

export function updateVortexes(dt) {
  for (let i = entities.vortexes.length - 1; i >= 0; i -= 1) {
    const vortex = entities.vortexes[i]
    vortex.life -= dt

    for (const enemy of entities.enemies) {
      const dx = vortex.x - enemy.x
      const dy = vortex.y - enemy.y
      const dist = Math.hypot(dx, dy)
      if (dist > vortex.r + enemy.r) continue

      inflict(enemy, vortex.dps * dt, vortex.name, false, true, vortex.source)
      enemy.shockTimer = Math.max(enemy.shockTimer, 0.22)

      const safeDist = Math.max(8, dist)
      const pullFactor = 0.35 + (1 - Math.min(1, safeDist / vortex.r)) * 0.65
      const pull = vortex.pull * pullFactor
      enemy.knockX += (dx / safeDist) * pull
      enemy.knockY += (dy / safeDist) * pull
    }

    if (vortex.life <= 0) entities.vortexes.splice(i, 1)
  }
}
