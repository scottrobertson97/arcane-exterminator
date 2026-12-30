import assert from 'node:assert/strict'
import test from 'node:test'
import { initialBuild, refreshStats, rollDamage } from '../src/systems/combat/scaling.js'
import { evolutionDefs } from '../src/data/evolutions.js'
import { upgradeDefs } from '../src/data/upgrades.js'
import { weaponDefs } from '../src/data/weapons.js'

function build(ranks = {}) {
  const player = { ...initialBuild(), hp: 100, maxHp: 100 }
  Object.assign(player.upgrades, ranks)
  refreshStats(player)
  return player
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`)
}

const allWeapons = Object.fromEntries(weaponDefs.map(w => [w.id, 1]))
const maxRanks = Object.fromEntries(upgradeDefs.map(option => [option.id, option.max]))

test('starter and every base weapon retain their original cadence and damage', () => {
  assert.deepEqual(Object.keys(build().weapons), ['bullets'])
  const { weapons } = build(allWeapons)
  for (const [id, damage, cooldown] of [
    ['bullets', 18, 1 / 1.2], ['frost', 10, 1 / 0.9], ['starfall', 10, 3.4],
    ['pulse', 28, 4.5], ['nova', 14, 2.6], ['blades', 14, 0.35],
    ['solar', 8, 0.6], ['chain', 12, 1.6], ['mines', 22, 5.5],
    ['trail', 14, 0.3], ['vortex', 9, 7],
  ]) {
    assert.equal(weapons[id].damage, damage)
    close(weapons[id].cooldown, cooldown)
  }
})

test('rank order, relic rarity order and repeated refreshes are immaterial', () => {
  const first = build()
  const second = build()
  const entries = Object.entries(maxRanks)
  const relics = { Railcast: { gold: 1, bronze: 2 }, 'Iron Heart': { silver: 1 } }
  first.relics = relics
  for (const [id, rank] of entries) {
    first.upgrades[id] = rank
    refreshStats(first)
  }
  for (const [id, rank] of entries.reverse()) {
    second.upgrades[id] = rank
    refreshStats(second)
  }
  second.relics = { 'Iron Heart': { silver: 1 }, Railcast: { bronze: 2, gold: 1 } }
  refreshStats(second)
  refreshStats(second)
  assert.deepEqual(first, second)
  close(first.weapons.nova.size, 85 * 1.1 ** 5)
  close(first.weapons.bullets.speed, 500 * 1.12 ** 5 * 1.3 * 1.2 ** 2)
  assert.equal(first.hp, first.maxHp)
  assert.equal(first.maxHp, Math.round(100 * 1.2 ** 5 + 38))
})

test('area, speed and amount reach the intended families only', () => {
  const { weapons } = build({ ...allWeapons, amount: 1, area: 1, projectile_speed: 1,
    duration: 1, pierce: 1, knockback: 1 })
  close(weapons.nova.size, 77)
  close(weapons.chain.range, 132)
  close(weapons.bullets.size, 4.4)
  close(weapons.blades.speed, 2.4 * 1.12)
  close(weapons.solar.radius, 66)
  close(weapons.mines.knockback, 225)
  close(weapons.trail.duration, 1.2 * 1.15)
  assert.equal(weapons.starfall.pierce, 2)
  assert.equal(weapons.mines.maxActive, 3)
  assert.equal(weapons.mines.amount, 2)
  assert.equal(weapons.chain.amount, 4)
  assert.equal(weapons.vortex.amount, 2)
  assert.equal(weapons.pulse.amount, undefined)
  assert.equal(weapons.nova.pierce, undefined)
})

test('all evolutions keep fused bonuses and apply modifiers after evolution', () => {
  const p = build(maxRanks)
  for (const recipe of evolutionDefs) p.evolutions[recipe.id] = true
  refreshStats(p)
  for (const recipe of evolutionDefs) {
    assert.equal(p.weapons[recipe.weaponId].name, recipe.name)
  }
  const { bullets, frost, nova, blades, chain, vortex } = p.weapons
  close(bullets.damage, 32 * 1.5 * 1.1 ** 5)
  close(bullets.cooldown, 0.5 * 0.92 ** 5)
  assert.equal(bullets.amount, 5)
  assert.equal(frost.amount, 7)
  assert.equal(frost.pierce, 9)
  close(blades.radius, 52 * 1.1 ** 5)
  close(nova.size, 110 * 1.1 ** 5)
  close(chain.range, 205 * 1.1 ** 5)
  close(vortex.duration, 4.2 * 1.15 ** 4)
  for (const weapon of Object.values(p.weapons)) {
    for (const value of Object.values(weapon)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value))
    }
  }
})

test('permanent and relic bonuses stack with passives and critical hits', () => {
  const p = build({ might: 1, cooldown: 1, crit_damage: 1, crit_chance: 1, curse: 2, luck: 2 })
  p.meta.damage = 1.25
  p.meta.fireRate = 1.2
  p.relics = { 'Heavy Rounds': { gold: 1 }, Overclock: { bronze: 1 } }
  refreshStats(p)
  const weapon = p.weapons.bullets
  close(weapon.damage, 18 * 1.25 * 1.1 * 1.375)
  close(weapon.cooldown, 1 / 1.2 / 1.2 / 1.2 * 0.92)
  close(weapon.critChance, 0.08)
  close(rollDamage({ ...weapon, critChance: 1 }), weapon.damage * 2.4)
  close(rollDamage({ ...weapon, critChance: 0 }), weapon.damage)
  close(p.modifiers.curse, 1.2)
  close(p.modifiers.luck, 1.4)
  close(p.xpGainMultiplier, 1.3)
})
