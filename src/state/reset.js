import { newRun } from '../data/campaign.js'
import { initialBuild, refreshStats } from '../systems/combat/scaling.js'
import {
  BOSS_WAVE_INTERVAL,
  RELIC_SPAWN_INTERVAL,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from '../config/constants.js'
import { applyZoom } from '../core/camera.js'
import { zoomState, player, input, entities, orbitCache, state, timers } from './gameState.js'

export function resetGame(characterId, stage, difficulty, skin) {
  state.run = newRun(stage, difficulty, skin)
  entities.strikes.length = entities.hazards.length = 0
  entities.drops.length = entities.numbers.length = 0
  input.up = input.down = input.left = input.right = input.mouseActive = false
  zoomState.index = 1
  applyZoom()

  player.x = WORLD_WIDTH / 2
  player.y = WORLD_HEIGHT / 2
  player.xp = 0
  player.level = 1
  player.nextXp = 20
  player.isMoving = false
  player.facingLeft = false
  player.runDistance = 0
  Object.assign(player, initialBuild(characterId))
  refreshStats(player)
  player.hp = player.maxHp

  entities.bullets.length = 0
  entities.enemies.length = 0
  entities.enemyProjectiles.length = 0
  entities.defeats.length = entities.hostileEffects.length = 0
  entities.orbs.length = 0
  entities.mines.length = 0
  entities.trails.length = 0
  entities.vortexes.length = 0
  entities.relics.length = 0
  entities.healthPacks.length = 0
  entities.stageItems.length = 0
  entities.pulses.length = 0
  entities.particles.length = 0
  entities.streams.length = entities.impacts.length = 0
  entities.chainArcs.length = 0
  orbitCache.blades.length = 0
  orbitCache.solars.length = 0

  state.elapsed = 0
  state.waveDuration = 30
  state.activeWave = 0
  state.paused = false
  state.nextBossWave = BOSS_WAVE_INTERVAL
  state.pendingLevels = 0
  state.pendingStatUps = 0
  state.pendingRelicRarities.length = 0
  state.comboKills = 0
  state.comboExpiresAt = 0
  state.comboXpMultiplier = 1
  state.kills = 0
  state.bossesDefeated = 0
  state.evolutionCount = 0
  state.stageItemsCollected = 0
  state.bonusShards = 0
  state.runResult = null
  state.noticeText = ''
  state.noticeExpiresAt = 0

  timers.shoot = 0
  timers.starfall = 0
  timers.spawn = 0
  timers.mines = 0
  timers.trail = 0
  timers.vortex = 0
  timers.pulse = 0
  timers.nova = 0
  timers.frost = 0
  timers.chain = 0
  timers.relic = Math.min(45, RELIC_SPAWN_INTERVAL)
}
