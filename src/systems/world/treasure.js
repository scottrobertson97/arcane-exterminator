import { entities, player, state, zoomState } from '../../state/gameState.js'
import { MAX_ENEMIES } from '../../config/constants.js'
import { camera } from '../../core/camera.js'
import { playSound } from '../../core/sound.js'
import { spawnEnemyAt, addRelicAt } from './spawning.js'
import { impact, inflict } from '../combat/damage.js'
import { record } from '../progression/collection.js'
import { announce } from './encounters.js'

const names = { vacuum: 'Vacuum', stop: 'Time Stop', nuke: 'Nova Bomb', frenzy: 'Frenzy', gold: 'Golden Cache' }

export function dropTreasure(enemy) {
  if (enemy.kind === 'goblin') {
    addRelicAt(enemy.x, enemy.y, 'gold', 'treasure')
    state.bonusShards += 3
    return
  }
  if (enemy.isBoss || entities.drops.length >= 12) return
  if (Math.random() < (enemy.isElite ? 0.14 : 0.018) * player.modifiers.luck) {
    const roll = Math.random()
    const type = roll < 0.06 ? 'gold' : ['vacuum', 'stop', 'nuke', 'frenzy'][Math.floor(Math.random() * 4)]
    entities.drops.push({ type, x: enemy.x, y: enemy.y, life: 22 })
  }
}

export function updateTreasure(dt) {
  const run = state.run
  if ((run.goblinTimer -= dt) <= 0 && entities.enemies.length < MAX_ENEMIES) {
    const a = Math.random() * Math.PI * 2
    const goblin = spawnEnemyAt(player.x + Math.cos(a) * 145, player.y + Math.sin(a) * 125, {
      forcedArchetype: 'rat', forcedTier: 1, forcedElite: false, kind: 'goblin', hpMultiplier: 1.6,
    })
    goblin.escapeTime = 16
    run.goblinTimer = 78 + Math.random() * 32
    announce('Treasure goblin  ·  Give chase!')
  }
  for (let i = entities.drops.length - 1; i >= 0; i--) {
    const drop = entities.drops[i]
    if ((drop.life -= dt) <= 0) {
      entities.drops.splice(i, 1)
      continue
    }
    if (Math.hypot(player.x - drop.x, player.y - drop.y) > 29) continue
    entities.drops.splice(i, 1)
    record('alchemy')
    announce(names[drop.type])
    playSound('bell')
    impact(player.x, player.y, 95, 'aegis')
    if (drop.type === 'stop') run.stop = 5
    if (drop.type === 'frenzy') run.frenzy = 8
    if (drop.type === 'vacuum') {
      for (const orb of entities.orbs) {
        orb.x = player.x
        orb.baseY = player.y
      }
    }
    if (drop.type === 'gold') addRelicAt(player.x, player.y, 'gold', 'treasure')
    if (drop.type === 'nuke') {
      const cam = camera()
      playSound('boom', 0.4)
      run.shake = 5
      impact(player.x, player.y, zoomState.viewWidth, 'blast', 0.55)
      for (const e of entities.enemies) {
        if (e.x + e.r >= cam.x && e.y + e.r >= cam.y &&
            e.x - e.r <= cam.x + zoomState.viewWidth && e.y - e.r <= cam.y + zoomState.viewHeight) {
          inflict(e, 150 + 12 * player.level, 'Nova Bomb')
        }
      }
    }
  }
}
