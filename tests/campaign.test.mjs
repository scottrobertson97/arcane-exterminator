import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_ENEMIES } from '../src/config/constants.js'
import { bestiary, stages, difficulties } from '../src/data/campaign.js'
import { weaponDefs } from '../src/data/weapons.js'
import { evolutionDefs } from '../src/data/evolutions.js'

// The simulation imports the browser asset registry and camera at module load.
globalThis.Image = class {}
globalThis.Audio = class {}
globalThis.document = { getElementById: () => ({ width: 1280, height: 720, getContext: () => ({}) }) }
const { state, entities, player } = await import('../src/state/gameState.js')
const { resetGame } = await import('../src/state/reset.js')
const { getEvolutionParts, activateEvolution, canEvolve } = await import('../src/systems/progression/build.js')
const { gainXp } = await import('../src/systems/progression/xp.js')
const { checkMilestones } = await import('../src/systems/progression/collection.js')
const { loadSave, saveProgress } = await import('../src/systems/progression/metaProgression.js')
const { fireProjectiles, updateBullets } = await import('../src/systems/combat/projectiles.js')
const { elementOf, contactEffect, shedStream, updateWeaponEffects } = await import('../src/systems/world/weaponEffects.js')
const { inflict, skillTier } = await import('../src/systems/combat/damage.js')
const { spawnMiniBoss, spawnEnemyAt } = await import('../src/systems/world/spawning.js')
const { guardianMovement, updateHazards } = await import('../src/systems/world/encounters.js')
const { spawnEnemyProjectile, updateEnemyProjectiles } = await import('../src/systems/world/enemyProjectiles.js')
const { updateEnemyEffects } = await import('../src/systems/world/enemyEffects.js')
const { updateEnemies } = await import('../src/systems/world/enemies.js')
const { updateTreasure } = await import('../src/systems/world/treasure.js')

beforeEach(() => {
  state.muted = true
  state.book = []
  resetGame('pip')
})

test('all 19 weapons evolve exactly once at both maximum ranks', () => {
  assert.equal(evolutionDefs.length, 19)
  assert.deepEqual(new Set(evolutionDefs.map(e => e.weaponId)), new Set(weaponDefs.map(w => w.id)))
  for (const recipe of evolutionDefs) {
    resetGame('pip')
    const { weapon, passive } = getEvolutionParts(recipe)
    assert.equal(passive.kind, 'passive')
    player.upgrades[weapon.id] = weapon.max - 1
    player.upgrades[passive.id] = passive.max
    assert.equal(canEvolve(recipe), false)
    player.upgrades[weapon.id]++
    player.upgrades[passive.id]--
    assert.equal(canEvolve(recipe), false)
    player.upgrades[passive.id]++
    assert.equal(activateEvolution(recipe), true)
    assert.equal(activateEvolution(recipe), false)
    const evolved = player.weapons[weapon.id]
    assert.equal(evolved.name, recipe.name)
    assert.ok(evolved.damage > 0 && evolved.cooldown > 0)
    assert.ok(Object.values(evolved).every(v => typeof v !== 'number' || Number.isFinite(v)))
  }
  assert.equal(state.book.length, evolutionDefs.length)
})

test('all eight guardians telegraph three attacks and enrage at half health', () => {
  const kinds = new Set()
  for (const stage of stages) {
    for (const wave of stage.lord ? [20] : [5, 10, 15, 20]) {
      resetGame('pip', stage)
      const boss = spawnMiniBoss(wave)
      kinds.add(boss.kind)
      assert.ok(bestiary[boss.kind])
      boss.hp = boss.maxHp / 2
      const attacks = new Set()
      for (let i = 0; i < 3; i++) {
        Object.assign(boss, { x: player.x + 60, y: player.y, dash: 0, attackTimer: 0 })
        guardianMovement(boss, 0.05, 1)
        assert.ok(boss.windup > 0)
        attacks.add(boss.action)
        guardianMovement(boss, boss.windup + 0.01, 1)
      }
      assert.ok(boss.enraged)
      assert.equal(attacks.size, 3)
    }
  }
  assert.equal(kinds.size, 8)
})

test('a scheduled guardian fits into a full wave without removing another guardian', () => {
  const first = spawnMiniBoss(5)
  while (entities.enemies.length < MAX_ENEMIES) spawnEnemyAt(100, 100)
  const second = spawnMiniBoss(10)
  assert.equal(entities.enemies.length, MAX_ENEMIES)
  assert.ok(entities.enemies.includes(first) && entities.enemies.includes(second))
})

test('time stop suspends contact damage, movement and guardian attacks', () => {
  const boss = spawnMiniBoss(5)
  Object.assign(boss, { x: player.x + 1, y: player.y, attackTimer: 0 })
  entities.drops.push({ type: 'stop', x: player.x, y: player.y, life: 10 })
  updateTreasure(0.05)
  assert.equal(state.run.stop, 5)
  updateEnemies(0.05)
  assert.equal(boss.x, player.x + 1)
  assert.equal(boss.windup, 0)
  assert.equal(player.hp, player.maxHp)
  state.run.stop = 0
  updateEnemies(0.05)
  assert.ok(boss.windup > 0)
})

test('each expansion stage gives warning before hazard damage', () => {
  for (const stage of stages.slice(1)) {
    resetGame('nyx', stage, difficulties[2], 1)
    state.run.zoneTimer = 0
    updateHazards(0.05)
    assert.ok(entities.hazards.length > 0)
    assert.ok(entities.hazards.every(h => h.delay > 0))
    assert.equal(player.hp, player.maxHp)
  }
})

test('skill tiers and unlocks persist correctly while run damage, timers and hazards reset', () => {
  for (const [i, level] of [1, 10, 20, 30, 40].entries()) {
    player.level = level
    assert.equal(skillTier(), Math.min(i + 1, 4))
  }
  state.activeWave = 5
  state.kills = 150
  checkMilestones(player)
  checkMilestones(player)
  assert.equal(state.run.unlocks.length, 6)
  const enemy = spawnEnemyAt(300, 300)
  const hp = enemy.hp
  inflict(enemy, hp * 2, 'Test')
  assert.equal(state.run.damage.Test, hp)
  state.run.frenzy = 8
  entities.hazards.push({})
  resetGame('rook')
  assert.ok(state.book.includes('moon-pip'))
  assert.deepEqual(state.run.damage, {})
  assert.equal(state.run.frenzy, 0)
  assert.equal(entities.hazards.length + entities.numbers.length + state.run.unlocks.length, 0)
  assert.deepEqual(player.upgrades, { familiar: 1 })
})

test('Rook earns more recovery at every talent milestone', () => {
  resetGame('rook')
  assert.equal(player.recovery, 0.5)
  for (const level of [10, 20, 30]) {
    while (player.level < level) gainXp(player.nextXp)
    assert.equal(player.recovery, 0.5 + 0.25 * level / 10)
  }
})

test('v2 saves preserve ranks and unlock Veteran for returning winners', () => {
  let saved = JSON.stringify({ version: 2, shards: 31, metaRanks: { damage: 2 }, lifetime: { victories: 1 } })
  globalThis.localStorage = { getItem: () => saved, setItem: (_, data) => { saved = data } }
  const migrated = loadSave()
  assert.equal(JSON.parse(saved).version, 3)
  assert.equal(migrated.shards, 31)
  assert.equal(migrated.metaRanks.damage, 2)
  assert.deepEqual(migrated.book, ['clear'])
  saveProgress({ ...migrated, book: ['rat_king', 'rat_king', null, 'bad key'] })
  assert.deepEqual(loadSave().book, ['rat_king', 'clear'])
})

test('a firebolt leaves a fading stream and a visual explosion without splash damage', () => {
  const target = spawnEnemyAt(player.x + 49, player.y)
  const nearby = spawnEnemyAt(player.x + 49, player.y + 25)
  const initial = target.hp
  const other = nearby.hp
  const weapon = player.weapons.bullets
  fireProjectiles(0.01, weapon, 'shoot', 'fire')
  updateBullets(0.05)
  assert.equal(entities.bullets[0].distance, weapon.speed * 0.05)
  assert.equal(entities.impacts.length, 0)
  updateBullets(0.05)
  assert.equal(target.hp, initial - weapon.damage)
  assert.equal(nearby.hp, other)
  assert.equal(entities.bullets.length, 0)
  assert.equal(entities.streams.length, 1)
  assert.equal(entities.impacts[0].effect, 'fire')
  assert.equal(entities.streams[0].x, entities.impacts[0].x)
  state.elapsed += 0.16
  updateWeaponEffects()
  assert.equal(entities.streams.length, 0)
  assert.equal(entities.impacts.length, 1)
  state.elapsed += 0.3
  updateWeaponEffects()
  assert.equal(entities.impacts.length, 0)
})

test('piercing frost bursts once per target and preserves the live stream', () => {
  resetGame('eira')
  spawnEnemyAt(player.x + 35, player.y)
  spawnEnemyAt(player.x + 88, player.y)
  fireProjectiles(0.01, { ...player.weapons.frost, amount: 1 }, 'frost', 'frost')
  for (let i = 0; i < 3; i++) updateBullets(0.04)
  assert.deepEqual(entities.impacts.map(hit => hit.effect), ['ice'])
  assert.equal(entities.streams.length, 0)
  for (let i = 0; i < 3; i++) updateBullets(0.04)
  assert.equal(entities.impacts.length, 2)
  assert.equal(entities.streams.length, 1)
})

test('weapon visual events have bounded counts and clear on restart', () => {
  for (const w of weaponDefs) assert.ok(elementOf(w), w.name)
  const w = player.weapons.bullets
  for (let i = 0; i < 200; i++) {
    const shot = { x: 20 * i, y: 50, distance: 36, aim: 0, weapon: w }
    contactEffect(w, shot, shot)
    shedStream(shot)
    assert.equal(shot.distance, 0)
  }
  assert.equal(entities.impacts.length, 56)
  assert.equal(entities.streams.length, 32)
  resetGame('pip')
  assert.equal(entities.impacts.length + entities.streams.length, 0)
})

test('hostile projectiles burst at contact exactly once and do not damage on expiry', () => {
  const hp = player.hp
  const shot = { x: player.x - 27, y: player.y, vx: 200, vy: 0, damage: 7, type: 'hex_bolt' }
  spawnEnemyProjectile(shot)
  spawnEnemyProjectile({ ...shot, life: 0.05 })
  updateEnemyProjectiles(0.03)
  assert.equal(entities.hostileEffects.length, 0)
  updateEnemyProjectiles(0.03)
  updateEnemyProjectiles(0.1)
  assert.equal(player.hp, hp - 7)
  assert.equal(entities.enemyProjectiles.length, 0)
  assert.equal(entities.hostileEffects.length, 1)
  assert.equal(entities.hostileEffects[0].element, 'violet')
  state.elapsed += 0.4
  updateEnemyEffects()
  assert.equal(entities.hostileEffects.length, 0)
})

test('death poses leave combat immediately and preserve their distinct animations and XP', () => {
  for (const forcedArchetype of ['rat', 'ash_bat', 'ironback_beetle', 'hex_acolyte']) {
    spawnEnemyAt(900, 650, { forcedArchetype, forcedElite: false }).hp = 0
  }
  updateEnemies(0.03)
  updateEnemies(0.03)
  assert.equal(entities.enemies.length, 0)
  assert.equal(entities.orbs.length, 4)
  assert.equal(state.kills, 4)
  assert.deepEqual(entities.defeats.map(d => d.style).sort(), ['flutter', 'shatter', 'spirit', 'tumble'])
  state.elapsed += 0.8
  updateEnemyEffects()
  assert.equal(entities.defeats.length, 0)
})

test('a mass defeat preserves guardian effects and cache rewards while bounding visual events', () => {
  for (let i = 0; i < MAX_ENEMIES - 1; i++) spawnEnemyAt(120 + i * 8, 130, { forcedElite: false }).hp = 0
  spawnMiniBoss(10).hp = 0
  updateEnemies(0.02)
  assert.equal(entities.defeats.length, 40)
  assert.ok(entities.defeats.some(d => d.style === 'guardian'))
  assert.equal(state.kills, MAX_ENEMIES)
  assert.equal(entities.relics.filter(r => r.source === 'boss').length, 1)
  assert.equal(entities.orbs.length, MAX_ENEMIES)
  resetGame('pip')
  assert.equal(entities.defeats.length, 0)
  assert.equal(entities.hostileEffects.length, 0)
})
