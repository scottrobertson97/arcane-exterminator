import { contactEffect } from '../world/weaponEffects.js'
import { entities, player, state } from '../../state/gameState.js'
import { playSound } from '../../core/sound.js'
import { rollDamage, talentRank } from './scaling.js'

export function skillTier() {
  return talentRank(player.level)
}

export function hurtPlayer(damage) {
  player.hp -= damage * (1 - state.run.crowd * 0.04)
}

export function impact(x, y, size, type = 'blast', life = 0.28) {
  if (entities.pulses.length < 180) entities.pulses.push({ x, y, r: 0, max: size, life, maxLife: life, type })
}

// Count actual HP removed. Small continuous ticks share a floating label.
export function inflict(target, damage, name, crit = false, continuous = false, source = null) {
  if (target.hp <= 0 || damage <= 0) return
  const run = state.run
  damage *= (1 + run.crowd * 0.06) * (target.armored ? 0.45 : 1)
  const amount = Math.min(target.hp, damage)
  target.hp -= amount
  run.damage[name] = (run.damage[name] || 0) + amount
  if (continuous && target.tickLabel?.life > 0.25) {
    target.tickLabel.value += amount
    return
  }
  if (source) contactEffect(source, target)
  const label = { value: amount, x: target.x, y: target.y - target.r, life: 0.58, crit }
  if (continuous) target.tickLabel = label
  target.flash = 0.085
  if (entities.numbers.length >= 72) entities.numbers.shift()
  entities.numbers.push(label)
  if (crit) {
    if (player.character.id === 'nyx') player.hp = Math.min(player.maxHp, player.hp + skillTier())
    run.shake = Math.max(run.shake, 1.4)
    impact(target.x, target.y, 17, 'star')
  }
}

export function hit(weapon, target, shot) {
  if (target.hp <= 0) return
  const damage = rollDamage(weapon)
  contactEffect(weapon, target, shot, damage > weapon.damage)
  inflict(target, damage, weapon.name, damage > weapon.damage)
  if (weapon.id === 'blades' || weapon.id === 'solar' || weapon.id === 'bible') playSound(weapon.id, 0.1)
  if (weapon.id === 'lance') player.hp = Math.min(player.maxHp, player.hp + (weapon.evolution ? 2 : 1))
  if (weapon.slow) target.shockTimer = Math.max(target.shockTimer, weapon.slow)
  if (player.character.id === 'eira' && target.shockTimer > 0 && !target.shatter &&
      Math.random() < 0.2 + 0.1 * skillTier()) {
    target.freeze = target.isBoss ? 0.35 : 1.1
    target.shatter = true
  }
}

export function burst(point, radius, damage, name, type) {
  impact(point.x, point.y, radius, type)
  for (const enemy of entities.enemies) {
    if (Math.hypot(enemy.x - point.x, enemy.y - point.y) < radius + enemy.r) inflict(enemy, damage, name)
  }
}
