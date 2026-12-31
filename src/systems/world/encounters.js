import { contactSpark, enemyBurst, enemyElement } from './enemyEffects.js'
import { MAX_ENEMIES, WORLD_HEIGHT, WORLD_WIDTH } from '../../config/constants.js'
import { clamp } from '../../core/utils.js'
import { bestiary } from '../../data/campaign.js'
import { playSound } from '../../core/sound.js'
import { entities, player, state } from '../../state/gameState.js'
import { hurtPlayer, impact } from '../combat/damage.js'
import { spawnEnemyAt } from './spawning.js'
import { spawnEnemyProjectile } from './enemyProjectiles.js'

const patterns = {
  rat_king: ['charge', 'shockwave', 'rats'],
  bat_queen: ['blink', 'blood', 'bats'],
  molten_beetle: ['lava', 'rush', 'rocks'],
  lich_king: ['skeletons', 'meteor', 'death ring'],
  stag: ['roots', 'charge', 'poison'],
  bear: ['hail', 'rush', 'shockwave'],
  titan: ['fissure', 'rocks', 'rush'],
  voidlord: ['portal', 'eyes', 'gravity'],
}
const summons = { rats: 'rat', bats: 'ash_bat', skeletons: 'skeleton', eyes: 'watcher' }
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const tau = Math.PI * 2

export function announce(text, time = 1.6) {
  state.run.banner = text
  state.run.bannerTime = time
}

function danger(type, x, y, radius, delay, life = 0.35, power = 12) {
  if (entities.hazards.length >= 72) return
  entities.hazards.push({ type, x, y, radius, delay, lead: delay, life, duration: life, power, next: 0 })
}

function volley(e, count, speed, type) {
  enemyBurst(e, enemyElement(type), e.isBoss ? 48 : 25)
  for (let i = 0; i < count; i++) {
    const angle = tau * i / count + state.elapsed
    spawnEnemyProjectile({ x: e.x, y: e.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: 6, life: 3.8, damage: 10, type })
  }
}

export function onMonsterDeath(e) {
  if (e.isBoss) {
    announce(bestiary[e.kind][0] + ' defeated')
    state.run.shake = 5
    playSound('roar', 0.32)
  } else if (e.kind === 'golem') volley(e, 5, 110, 'ice')
  else if (e.kind === 'treant') danger('roots', e.x, e.y, 44, 0.6, 1.5, 4)
  else if (e.kind === 'imp') danger('lava', e.x, e.y, 42, 0.55, 2, 6)
  else if (e.kind === 'watcher') danger('gravity', e.x, e.y, 84, 0.55, 1.4, 4)
}

function beginAttack(e) {
  const list = patterns[e.kind]
  const action = list[e.turn++ % list.length]
  const angle = Math.atan2(player.y - e.y, player.x - e.x)
  const count = e.enraged ? 7 : 4
  const lead = e.enraged ? 0.72 : 1
  e.action = action
  e.windup = lead
  e.windupDuration = lead
  e.aim = angle
  e.range = Math.min(distance(player, e) + 90, 490)
  if (action === 'blink' || action === 'portal') {
    e.tx = clamp(player.x + 165 * Math.cos(e.turn * 2), 36, WORLD_WIDTH - 36)
    e.ty = clamp(player.y + 165 * Math.sin(e.turn * 2), 36, WORLD_HEIGHT - 36)
    danger('blink', e.tx, e.ty, 52, lead, 0.3, 8)
  } else if (['death ring', 'shockwave'].includes(action)) {
    danger('ring', e.x, e.y, action === 'death ring' ? 540 : 350, lead, 1.55, 16)
    if (e.enraged) danger('ring', e.x, e.y, 440, lead + 0.65, 1.55, 14)
  } else if (['meteor', 'rocks', 'hail', 'lava', 'roots', 'poison', 'gravity', 'fissure'].includes(action)) {
    for (let i = 0; i < count; i++) {
      const d = action === 'fissure' ? i * 48 : i ? 85 + Math.random() * 110 : 0
      const a = action === 'fissure' ? angle : i * 2.4
      const pool = ['lava', 'roots', 'poison', 'gravity', 'fissure'].includes(action)
      danger(action, player.x + d * Math.cos(a), player.y + d * Math.sin(a),
        action === 'gravity' ? 84 : 48, lead + i * 0.12, pool ? 2.5 : 0.3, pool ? 7 : 14)
    }
  }
}

function release(e) {
  const action = e.action
  if (summons[action]) {
    const kind = summons[action]
    const count = e.enraged ? 9 : 5
    for (let i = 0; i < count && entities.enemies.length < MAX_ENEMIES; i++) {
      const a = i * tau / count
      const summoned = spawnEnemyAt(e.x + Math.cos(a) * 62, e.y + Math.sin(a) * 62, {
        forcedArchetype: kind === 'ash_bat' ? kind : 'rat',
        kind: kind === 'rat' ? null : kind, forcedElite: false, hpMultiplier: 0.55,
      })
      enemyBurst(summoned, 'spirit', 23)
    }
  } else if (action === 'charge' || action === 'rush') {
    e.dash = 0.6
    e.armored = action === 'rush'
    e.dashHit = false
  } else if (action === 'blood') volley(e, e.enraged ? 22 : 14, 165, 'blood')
  else if (action === 'blink' || action === 'portal') {
    impact(e.x, e.y, 64, 'singularity')
    e.x = e.tx
    e.y = e.ty
    if (action === 'portal' || e.enraged) volley(e, 10, 140, 'hex_bolt')
  }
  playSound('slam', 0.22)
  e.attackTimer = e.enraged ? 1.7 : 2.9
}

export function guardianMovement(e, dt, slow) {
  if (!e.enraged && e.hp <= e.maxHp / 2) {
    e.enraged = true
    e.attackTimer = Math.min(e.attackTimer, 0.6)
    announce(bestiary[e.kind][0] + '  ·  Phase II')
    impact(e.x, e.y, 94, 'blast', 0.6)
    playSound('roar')
  }
  if (e.dash > 0) {
    e.dash -= dt
    if (!e.dashHit && distance(e, player) < e.r + player.r) {
      contactSpark(e)
      hurtPlayer(18)
      e.dashHit = true
    }
    if (e.armored && e.kind === 'molten_beetle' && (e.poolTime -= dt) <= 0) {
      danger('lava', e.x, e.y, 35, 0.38, 2, 6)
      e.poolTime = 0.14
    }
    if (e.dash <= 0) {
      e.armored = false
      enemyBurst(e, enemyElement(e.kind), 44)
    }
    return { direct: true, vx: Math.cos(e.aim) * e.range / 0.6, vy: Math.sin(e.aim) * e.range / 0.6 }
  }
  if (e.windup > 0) {
    e.windup -= dt
    if (e.windup <= 0) release(e)
    return { direct: true, vx: 0, vy: 0 }
  }
  if ((e.attackTimer -= dt) <= 0 && distance(player, e) < 385) beginAttack(e)
  const speed = e.speed * slow * (e.enraged ? 1.23 : 1)
  const d = distance(player, e) || 1
  return { steer: 6, vx: (player.x - e.x) * speed / d, vy: (player.y - e.y) * speed / d }
}

function stageEvent(stage) {
  const { x, y } = player
  switch (stage) {
    case 'woods':
      danger('poison', x, y, 78, 1.1, 4, 6)
      danger('roots', x + 95, y + 36, 59, 1.2, 3, 5)
      break
    case 'ice':
      for (let i = 0; i < 9; i++) danger('hail', x + Math.sin(i * 2) * i * 30,
        y + Math.cos(i * 2) * i * 30, 44, 0.95 + 0.15 * i)
      break
    case 'depths':
      for (let i = -4; i <= 4; i++) danger('fissure', x + i * 52, y + i * 20, 39, 1 + 0.09 * i, 3, 8)
      danger('meteor', x - 115, y + 110, 60, 1.35)
      break
    case 'abyss':
      danger('gravity', x + 80, y, 170, 1, 3.5, 8)
      danger('gate', x - 90, y + 60, 36, 0.7, 4, 0)
      break
  }
}

export function updateHazards(dt) {
  const run = state.run
  if ((run.zoneTimer -= dt) <= 0) {
    stageEvent(run.stage.id)
    run.zoneTimer = 7
  }
  for (let i = entities.hazards.length - 1; i >= 0; i--) {
    const h = entities.hazards[i]
    if ((h.delay -= dt) > 0) continue
    if (h.life === h.duration && h.duration <= 0.35) {
      enemyBurst(h, enemyElement(h.type), h.radius * 1.15)
      run.shake = 2
    }
    h.life -= dt
    h.next -= dt
    const d = distance(h, player)
    const ring = h.type === 'ring'
    if (ring ? Math.abs(d - h.radius * (1 - h.life / h.duration)) <= player.r + 6 : d <= h.radius + player.r) {
      if (h.type === 'gravity') {
        player.x = clamp(player.x + (h.x - player.x) * dt * 1.1, player.r, WORLD_WIDTH - player.r)
        player.y = clamp(player.y + (h.y - player.y) * dt * 1.1, player.r, WORLD_HEIGHT - player.r)
      }
      if (h.type === 'gate') {
        player.x = WORLD_WIDTH - player.x
        player.y = WORLD_HEIGHT - player.y
        h.life = 0
      }
      if (h.next <= 0 && (h.type !== 'gravity' || d < 36)) {
        if (h.power) enemyBurst(player, h.type === 'ring' ? 'blood' : enemyElement(h.type), 26)
        hurtPlayer(h.power)
        if (h.type === 'roots') run.root = 0.5
        h.next = ring ? 3 : 0.7
      }
    }
    if (h.life <= 0) entities.hazards.splice(i, 1)
  }
}
