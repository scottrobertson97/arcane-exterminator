import { playSound } from '../../core/sound.js'
import { entities, player, timers, state } from '../../state/gameState.js'
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../config/constants.js'
import { nearestEnemy } from './targeting.js'
import { createQuadtree } from '../world/quadtree.js'
import { hit, burst, skillTier, impact } from './damage.js'

const enemyHitQuadtree = createQuadtree({
  x: 0,
  y: 0,
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
})
const bulletHitCandidates = []

export function fireProjectiles(dt, weapon, timer, type, radial = false) {
  timers[timer] -= dt
  if (timers[timer] > 0) return
  const target = radial ? null : nearestEnemy()
  if (!radial && !target) return
  const angle = radial ? Math.random() * Math.PI * 2
    : Math.atan2(target.y - player.y, target.x - player.x)
  const spread = radial ? Math.PI * 2 / weapon.amount : weapon.spread
  const start = radial ? angle : angle - (weapon.amount - 1) * spread / 2
  for (let i = 0; i < weapon.amount; i += 1) {
    const direction = start + i * spread
    entities.bullets.push({
      explosive: player.character.id === 'pip' && ++state.run.shots % 5 === 0,
      x: player.x, y: player.y,
      vx: Math.cos(direction) * weapon.speed,
      vy: Math.sin(direction) * weapon.speed,
      r: weapon.size,
      life: weapon.duration,
      type,
      weapon,
      pierce: weapon.pierce,
      hitTargets: [],
    })
  }
  playSound(weapon.id)
  timers[timer] = weapon.cooldown
}

export function updateBullets(dt) {
  enemyHitQuadtree.clear()
  let maxEnemyRadius = 0
  for (const enemy of entities.enemies) {
    if (enemy.hp <= 0) continue
    enemyHitQuadtree.insert(enemy)
    maxEnemyRadius = Math.max(maxEnemyRadius, enemy.r)
  }

  for (let i = entities.bullets.length - 1; i >= 0; i -= 1) {
    const bullet = entities.bullets[i]
    bullet.x += bullet.vx * dt
    bullet.y += bullet.vy * dt
    bullet.life -= dt

    const evolved = bullet.type === 'glacial' || bullet.type === 'inferno'
    if (entities.particles.length < 700) entities.particles.push({
      x: bullet.x,
      y: bullet.y,
      vx: (Math.random() - 0.5) * 40,
      vy: (Math.random() - 0.5) * 40,
      r: (evolved ? 1 : 3) + Math.random() * 2,
      life: evolved ? 0.18 : 0.35,
      color:
        bullet.type === 'frost' || bullet.type === 'glacial'
          ? 'ice'
          : bullet.type === 'starfall'
            ? 'spark'
            : 'fire',
    })

    let spent = false
    bulletHitCandidates.length = 0
    enemyHitQuadtree.queryCircle(
      bullet.x,
      bullet.y,
      bullet.r + maxEnemyRadius,
      bulletHitCandidates,
    )
    for (const enemy of bulletHitCandidates) {
      if (enemy.hp <= 0) continue
      if (bullet.hitTargets?.includes(enemy)) continue
      const dx = enemy.x - bullet.x
      const dy = enemy.y - bullet.y
      if (Math.hypot(dx, dy) < enemy.r + bullet.r) {
        hit(bullet.weapon, enemy)
        if (!evolved) impact(bullet.x, bullet.y, 14, bullet.type === 'frost' ? 'frost' : bullet.type === 'fire' ? 'blast' : 'star', 0.16)
        if (bullet.explosive) {
          burst(enemy, 50 + skillTier() * 10, bullet.weapon.damage * (0.5 + skillTier() * 0.25), 'Pip • Kindling', 'inferno')
          bullet.explosive = false
        }
        if (bullet.type === 'starfall' && bullet.weapon.evolution) {
          burst(enemy, 48, bullet.weapon.damage * 0.6, bullet.weapon.name, 'star')
        }
        if (evolved) {
          entities.pulses.push({
            type: bullet.type, x: bullet.x, y: bullet.y,
            r: 0, max: 23, life: 0.24, maxLife: 0.24,
          })
        }
        if (bullet.weapon.slow) {
          enemy.shockTimer = Math.max(enemy.shockTimer, bullet.weapon.slow)
        }
        if (bullet.hitTargets) bullet.hitTargets.push(enemy)
        bullet.pierce = Math.max(0, (bullet.pierce || 1) - 1)
        spent = bullet.pierce <= 0
        break
      }
    }

    if (
      spent ||
      bullet.life <= 0 ||
      bullet.x < -30 ||
      bullet.x > WORLD_WIDTH + 30 ||
      bullet.y < -30 ||
      bullet.y > WORLD_HEIGHT + 30
    ) {
      entities.bullets.splice(i, 1)
    }
  }
}
