import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/data/characters.js'
import { initialBuild, refreshStats } from '../src/systems/combat/scaling.js'

function start(id) {
  const player = { ...initialBuild(id), hp: 0, maxHp: 0 }
  refreshStats(player)
  return player
}

test('each hero has one distinct level-one weapon, full HP and no passive ranks', () => {
  assert.equal(new Set(characters.map(c => c.weapon)).size, characters.length)
  for (const hero of characters) {
    const p = start(hero.id)
    assert.equal(p.character.id, hero.id)
    assert.equal(p.hp, hero.health)
    assert.equal(p.speed, hero.speed)
    assert.deepEqual(p.upgrades, { [hero.weapon]: 1 })
    assert.deepEqual(Object.keys(p.weapons), [hero.weapon])
    assert.equal(p.weapons[hero.weapon].level, 1)
  }
  assert.equal(start().character.id, 'pip')
  assert.equal(start('missing').character.id, 'pip')
})

test('hero traits apply to compatible acquisitions, passives, meta upgrades and evolutions', () => {
  const brann = start('brann')
  brann.upgrades.might = 5
  brann.upgrades.bullets = 5
  brann.evolutions.inferno_salvo = true
  brann.meta.damage = 1.05
  brann.meta.maxHp = 1.06
  refreshStats(brann)
  assert.equal(brann.maxHp, Math.round(145 * 1.06))
  assert.ok(Math.abs(brann.weapons.bullets.damage - 48 * 1.15 * 1.05 * 1.1 ** 5) < 1e-8)
  const eira = start('eira')
  eira.upgrades.blades = 1
  eira.upgrades.projectile_speed = 1
  refreshStats(eira)
  assert.ok(Math.abs(eira.weapons.blades.speed - 2.4 * 1.2 * 1.12) < 1e-8)
  assert.ok(Math.abs(eira.weapons.frost.speed - 360 * 1.2 * 1.12) < 1e-8)
  const zeph = start('zeph')
  zeph.upgrades.cooldown = 1
  refreshStats(zeph)
  assert.ok(Math.abs(zeph.weapons.chain.cooldown - 1.6 * 0.85 * 0.92) < 1e-8)
  assert.deepEqual(start('brann').upgrades, { blades: 1 })
  assert.equal(start('pip').weapons.bullets.damage, 18)
})
