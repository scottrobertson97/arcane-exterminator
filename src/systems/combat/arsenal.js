import { enemyBurst } from '../world/enemyEffects.js'
import { detonation, shedStream } from '../world/weaponEffects.js'
import { entities, player, state } from '../../state/gameState.js'
import { playSound } from '../../core/sound.js'
import { weaponDefs } from '../../data/weapons.js'
import { nearestEnemy } from './targeting.js'
import { chainLightning } from './abilities.js'
import { burst, hit, impact, inflict, skillTier } from './damage.js'
import { rollDamage } from './scaling.js'

const spells = weaponDefs.filter(w => w.expansion)
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const turn = 2 * Math.PI

export function satellite(w, i) {
  const angle = state.elapsed * (w.id === 'bible' ? -w.speed : 1.9) + turn * i / w.amount
  return {
    x: player.x + Math.cos(angle) * (w.radius || 46),
    y: player.y + Math.sin(angle) * (w.radius || 46),
  }
}

export function updateTalent(distanceMoved) {
  const run = state.run
  if (player.character.id === 'brann') {
    run.crowd = Math.min(3 + skillTier(), entities.enemies.filter(e => distance(player, e) <= 110).length)
  }
  if (player.character.id === 'zeph') {
    run.charge = Math.min(360, run.charge + distanceMoved)
    if (run.charge >= 360 && entities.enemies.length) {
      run.charge = 0
      chainLightning({ ...player.weapons.chain, name: 'Zeph • Static', amount: 2 + skillTier() })
      playSound('chain')
    }
  }
}

function areaHit(w, center, aim) {
  for (const enemy of entities.enemies) {
    const d = distance(center, enemy) || 1
    if (d > w.size + enemy.r) continue
    const angle = Math.atan2(enemy.y - center.y, enemy.x - center.x)
    if (w.id === 'scythe' && !w.evolution && Math.cos(angle - aim) < -0.15) continue
    hit(w, enemy)
    enemy.knockX += Math.cos(angle) * w.knockback
    enemy.knockY += Math.sin(angle) * w.knockback
    if (w.id === 'hammer') enemy.shockTimer = 1
  }
}

function cast(w, target) {
  const aim = Math.atan2(target.y - player.y, target.x - player.x)
  const point = w.id === 'scythe' ? player : target
  const base = { w, x: point.x, y: point.y, aim, age: 0, life: 0.38 }
  switch (w.id) {
    case 'hammer':
    case 'scythe':
      areaHit(w, base, aim)
      entities.strikes.push(base)
      if (w.id === 'hammer') {
        detonation(w, base)
        impact(base.x, base.y, w.size, 'pulse')
        state.run.shake = 3
      }
      break
    case 'poison':
      for (let i = 0; i < (w.evolution ? 3 : 1); i++) {
        entities.strikes.push({ ...base, x: base.x + [0, -1, 1][i] * w.size,
          life: w.duration, dps: rollDamage(w), radius: 8 })
      }
      break
    case 'rift':
      for (const enemy of entities.enemies) {
        if (w.evolution || distance(enemy, target) <= w.size) {
          enemy.freeze = Math.max(enemy.freeze || 0, w.duration * (enemy.isBoss ? 0.35 : 1))
          hit(w, enemy)
        }
      }
      entities.strikes.push({ ...base, life: w.duration })
      break
    default:
      for (let i = 0; i < w.amount; i++) {
        const start = w.id === 'familiar' ? satellite(w, i) : player
        const focus = w.id === 'familiar' ? nearestEnemy(start) : target
        const angle = Math.atan2(focus.y - start.y, focus.x - start.x) +
          (w.spread || 0) * (i - (w.amount - 1) / 2)
        entities.strikes.push({ ...base, x: start.x, y: start.y, aim: angle, distance: 0,
          life: w.duration, seen: new Set(), pierce: w.pierce,
          explosive: player.character.id === 'pip' && ++state.run.shots % 5 === 0 })
      }
  }
  playSound(w.id)
}

function travel(s, dt) {
  const w = s.w
  if (w.id === 'bone' && s.age > w.duration * 0.5) {
    if (!s.returning) {
      shedStream(s)
      s.returning = true
      s.seen.clear()
    }
    s.aim = Math.atan2(player.y - s.y, player.x - s.x)
    if (distance(s, player) < Math.max(14, w.speed * dt * 1.55)) s.life = 0
  }
  const step = w.speed * dt * (s.returning ? 1.55 : 1)
  const steps = Math.max(1, Math.ceil(step / 12))
  for (let n = 0; n < steps && s.life > 0; n++) {
    s.distance += step / steps
    s.x += Math.cos(s.aim) * step / steps
    s.y += Math.sin(s.aim) * step / steps
    for (const enemy of entities.enemies) {
      if (enemy.hp <= 0 || s.seen.has(enemy) || distance(s, enemy) > w.size + enemy.r) continue
      s.seen.add(enemy)
      hit(w, enemy, s)
      if (s.explosive) {
        burst(enemy, 50 + skillTier() * 10, w.damage * (0.5 + skillTier() * 0.25), 'Pip • Kindling', 'inferno')
        s.explosive = false
      }
      if (w.id === 'familiar' && w.evolution) burst(enemy, 46, w.damage * 0.6, w.name, 'inferno')
      if (w.id === 'bone') {
        if (!s.returning && --s.pierce > 0) {
          const next = entities.enemies.find(e => e.hp > 0 && !s.seen.has(e) && distance(s, e) < 180)
          if (next) {
            shedStream(s)
            s.aim = Math.atan2(next.y - s.y, next.x - s.x)
          }
        } else if (!s.returning) {
          s.age = w.duration
          return
        }
      } else if (--s.pierce <= 0) {
        s.life = 0
        return
      }
    }
  }
}

function updateTomes(w) {
  for (let i = 0; i < w.amount; i++) {
    const center = satellite(w, i)
    for (const enemy of entities.enemies) {
      if (enemy.bookUntil > state.elapsed || distance(center, enemy) > w.size + enemy.r) continue
      hit(w, enemy)
      enemy.bookUntil = state.elapsed + w.cooldown / (state.run.frenzy ? 2 : 1)
    }
    if (w.evolution) {
      for (let j = entities.enemyProjectiles.length - 1; j >= 0; j--) {
        const shot = entities.enemyProjectiles[j]
        if (distance(center, shot) < w.size + 6) {
          enemyBurst(shot, 'gold', 23, shot)
          entities.enemyProjectiles.splice(j, 1)
        }
      }
    }
  }
}

export function updateArsenal(dt, attackTime) {
  const cooldowns = state.run.cooldowns
  for (const { id } of spells) {
    const w = player.weapons[id]
    if (!w) continue
    if (id === 'bible') {
      updateTomes(w)
      continue
    }
    cooldowns[id] = (cooldowns[id] || 0) - attackTime
    if (cooldowns[id] > 0) continue
    const target = nearestEnemy()
    if (!target || (id === 'scythe' && distance(player, target) > w.size + target.r)) continue
    cast(w, target)
    cooldowns[id] = w.cooldown
  }

  for (let i = entities.strikes.length - 1; i >= 0; i--) {
    const s = entities.strikes[i]
    s.life -= dt
    s.age += dt
    if (s.seen) travel(s, dt)
    if (s.w.id === 'poison') {
      s.radius = s.w.size * Math.min(1, 0.15 + s.age * 0.75)
      for (const enemy of entities.enemies) {
        if (distance(s, enemy) < s.radius + enemy.r) inflict(enemy, s.dps * dt, s.w.name, false, true, s.w)
      }
    }
    if (s.life <= 0) {
      if (s.w.evolution && ['hammer', 'rift'].includes(s.w.id)) {
        burst(s, s.w.size * 1.3, s.w.damage, s.w.name, 'nova')
      }
      if (s.seen) shedStream(s)
      entities.strikes.splice(i, 1)
    }
  }
}
