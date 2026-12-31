import { BEETLE_WINDUP_TIME, HEX_CAST_RANGE } from '../../config/constants.js'
import { ctx } from '../../core/dom.js'
import {
  bladeSprite, enemySpriteMap, fx, healthSprite, icons,
  playerSprites, relicSprite, sheets,
} from '../../core/assets.js'
import { entities, orbitCache, player, state } from '../../state/gameState.js'
import { disc, drawSprite, ring } from './sprite.js'

function shadow(x, y, r) {
  ctx.fillStyle = '#06091c88'
  ctx.beginPath()
  ctx.ellipse(x, y + r, r, r * 0.4, 0, 0, Math.PI * 2)
  ctx.fill()
}

export function drawBladeOrbits(cam) {
  const blades = player.weapons.blades
  const evolved = blades?.evolution
  for (const blade of orbitCache.blades) {
    const angle = Math.atan2(blade.y - player.y, blade.x - player.x)
    const sprite = evolved ? fx.tempest_blade : bladeSprite
    const x = blade.x - cam.x
    const y = blade.y - cam.y
    if (evolved) {
      ctx.save()
      ctx.translate(player.x - cam.x, player.y - cam.y)
      ctx.rotate(angle)
      const radius = blades.radius
      const sweep = Math.PI * 1.5 / blades.amount
      ctx.beginPath()
      ctx.arc(0, 0, radius + 5, -sweep, 0)
      ctx.arc(0, 0, radius - 4, 0, -sweep, true)
      const wake = ctx.createLinearGradient(0, -radius * Math.sin(sweep), 0, 0)
      wake.addColorStop(0, '#9312ff00')
      wake.addColorStop(0.8, '#bd51ff92')
      wake.addColorStop(1, '#ffe7ff')
      ctx.fillStyle = wake
      ctx.fill()
      ctx.restore()
    }
    if (!drawSprite(sprite, x, y, blades.size * 2, angle + Math.PI / 2)) {
      disc(x, y, blades.size, '#dbe7ff')
    }
  }
}

export function drawSolarOrbits(cam) {
  for (const orb of orbitCache.solars) {
    const x = orb.x - cam.x
    const y = orb.y - cam.y
    const size = player.weapons.solar.size
    if (!drawSprite(player.weapons.solar.evolution ? icons.eclipse : icons.solar, x, y, size * 2.625, state.elapsed)) disc(x, y, size, '#ffda75')
  }
}

// Anchor the bright head of each missile on its hitbox, leaving the tail behind.
function missile(shot, cam, sprite, size, color) {
  const angle = Math.atan2(shot.vy, shot.vx)
  const x = shot.x - cam.x
  const y = shot.y - cam.y
  const evolved = shot.type === 'inferno' || shot.type === 'glacial'
  const fire = shot.type === 'fire'
  const tail = size * (evolved ? 0.34 : fire ? 0.31 : 0.25)
  if (evolved) {
    const ice = shot.type === 'glacial'
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    for (let i = 1; i <= 6; i++) {
      const spread = Math.sin(i * 0.8 + shot.life * 18) * i
      ctx.globalAlpha = 1 - i / 7
      for (const side of [-1, 1]) {
        if (ice) drawSprite(fx.gem, -i * 7, side * spread, 7 - i)
        else disc(-i * 7, side * spread, 3 - i * 0.35, i < 3 ? '#fff19a' : '#ff6325')
      }
    }
    ctx.restore()
  }
  const frame = fire ? 7 - Math.floor(shot.life * 24) % 8 : 0
  if (!drawSprite(sprite, x - Math.cos(angle) * tail, y - Math.sin(angle) * tail,
    size, angle, false, fire ? sheets.fire : null, frame)) {
    disc(x, y, shot.r, color)
  }
}

export function drawBullets(cam) {
  for (const bullet of entities.bullets) {
    if (bullet.type === 'starfall') {
      const x = bullet.x - cam.x
      const y = bullet.y - cam.y
      if (!drawSprite(fx.star, x, y, bullet.r * 4, state.elapsed * 3)) disc(x, y, bullet.r, '#ffeb89')
    } else if (bullet.type === 'glacial') {
      missile(bullet, cam, fx.glacial, bullet.r * 8, '#bbf1ff')
    } else if (bullet.type === 'inferno') {
      missile(bullet, cam, fx.inferno, bullet.r * 6.4, '#ffb768')
    } else {
      missile(bullet, cam, fx[bullet.type], bullet.r * 5, '#ffb768')
    }
  }
}

export function drawEnemyProjectiles(cam) {
  for (const shot of entities.enemyProjectiles) {
    if (shot.type === 'blood' || shot.type === 'ice') {
      drawSprite(shot.type === 'ice' ? fx.glacial : fx.blood, shot.x - cam.x, shot.y - cam.y, 22)
      disc(shot.x - cam.x, shot.y - cam.y, shot.r, shot.type === 'ice' ? '#99faff' : '#ff3a58')
      continue
    }
    missile(shot, cam, fx.hex, shot.r * 5, '#ff76ef')
  }
}

export function drawMines(cam) {
  ctx.save()
  for (const mine of entities.mines) {
    const armed = mine.armTimer <= 0
    const x = mine.x - cam.x
    const y = mine.y - cam.y
    ctx.globalAlpha = armed ? 0.65 + 0.25 * Math.sin(mine.life * 5) : 0.25
    ring(x, y, mine.triggerRadius, '#ff9848')
    ctx.globalAlpha = armed ? 1 : 0.45
    if (!drawSprite(mine.weapon.evolution ? icons.hellmine : icons.mines, x, y, mine.r * 2)) disc(x, y, mine.r, '#ff6029')
  }
  ctx.restore()
}

export function drawStageItems(cam) {
  for (const item of entities.stageItems) {
    const x = item.x - cam.x
    const y = item.y - cam.y
    disc(x, y, item.r + 7, '#081128d9')
    ring(x, y, item.r + 6, item.color, 2)
    drawSprite(fx.sigil, x, y, 60, state.elapsed * 0.3)
    if (!drawSprite(icons[item.upgradeId], x, y + 2 * Math.sin(item.wobble), 30)) {
      disc(x, y, item.r, item.color)
    }
  }
}

export function drawRelics(cam) {
  for (const relic of entities.relics) {
    const x = relic.x - cam.x
    const y = relic.y - cam.y
    const boss = relic.source === 'boss'
    const color = relic.rarity === 'gold' ? '#ffd258' : relic.rarity === 'silver' ? '#acdbff' : '#db925f'
    shadow(x, y, relic.r)
    if (boss) drawSprite(fx.sigil, x, y, 48, state.elapsed * 0.5)
    ring(x, y, boss ? 20 : 16, color, 1.5)
    const sprite = icons[relic.rarity] || relicSprite
    if (!drawSprite(sprite, x, y + Math.sin(relic.wobble), boss ? 31 : 25)) {
      disc(x, y, relic.r, color)
    }
    drawSprite(fx.star, x + 9, y - 8, 7 + 4 * Math.sin(relic.wobble))
  }
}

export function drawHealthPacks(cam) {
  for (const pack of entities.healthPacks) {
    const x = pack.x - cam.x
    const y = pack.y - cam.y
    shadow(x, y, pack.r)
    if (!drawSprite(healthSprite, x, y + 2 * Math.sin(pack.wobble), pack.r * 2.2)) {
      disc(x, y, pack.r, '#ff345c')
    }
  }
}

function getChargeDirection(enemy) {
  const objectDirection = enemy.chargeDirection || enemy.chargeDir
  let x =
    objectDirection?.x ??
    enemy.chargeDirX ??
    enemy.chargeDx ??
    enemy.chargeX ??
    enemy.vx ??
    0
  let y =
    objectDirection?.y ??
    enemy.chargeDirY ??
    enemy.chargeDy ??
    enemy.chargeY ??
    enemy.vy ??
    0
  let length = Math.hypot(x, y)
  if (length < 0.001) {
    x = player.x - enemy.x
    y = player.y - enemy.y
    length = Math.hypot(x, y)
  }
  if (length < 0.001) return { x: 1, y: 0 }
  return { x: x / length, y: y / length }
}

function drawEnemyBehaviorTelegraph(enemy, cam) {
  if (
    enemy.spriteKey !== 'ash_bat' &&
    enemy.spriteKey !== 'ironback_beetle'
  ) {
    return
  }

  const phase = String(enemy.behaviorPhase || '').toLowerCase()
  const isWindup = phase.includes('windup')
  const isCharge = phase.includes('charge') || phase.includes('swoop')
  if (!isWindup && !isCharge) return

  const direction = getChargeDirection(enemy)
  const perpendicular = { x: -direction.y, y: direction.x }
  const x = enemy.x - cam.x
  const y = enemy.y - cam.y
  const isBeetle = enemy.spriteKey === 'ironback_beetle'
  const distance = isBeetle ? 104 : 82
  const start = enemy.r + 5
  const endX = x + direction.x * distance
  const endY = y + direction.y * distance
  const color = isBeetle
    ? isWindup
      ? 'rgba(232, 165, 108, 0.9)'
      : 'rgba(255, 112, 109, 0.82)'
    : isWindup
      ? 'rgba(232, 155, 255, 0.9)'
      : 'rgba(183, 220, 255, 0.82)'

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = isWindup ? 2 : 4
  ctx.setLineDash(isWindup ? [6, 5] : [])
  ctx.beginPath()
  ctx.moveTo(x + direction.x * start, y + direction.y * start)
  ctx.lineTo(endX, endY)
  ctx.stroke()
  ctx.setLineDash([])

  const arrowSize = isBeetle ? 9 : 7
  ctx.beginPath()
  ctx.moveTo(endX, endY)
  ctx.lineTo(
    endX - direction.x * arrowSize + perpendicular.x * arrowSize * 0.65,
    endY - direction.y * arrowSize + perpendicular.y * arrowSize * 0.65,
  )
  ctx.lineTo(
    endX - direction.x * arrowSize - perpendicular.x * arrowSize * 0.65,
    endY - direction.y * arrowSize - perpendicular.y * arrowSize * 0.65,
  )
  ctx.closePath()
  ctx.fill()

  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x, y, enemy.r + (isWindup ? 6 : 3), 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

const affixColors = { fast: '#ffd166', tank: '#72ed98', volatile: '#ff7049', leech: '#d090ff' }

function enemyFrame(enemy, key) {
  switch (key) {
    case 'ash_bat':
      if (enemy.behaviorPhase === 'windup') return 0
      if (enemy.behaviorPhase === 'swoop') return 2
      return Math.floor(enemy.behaviorAge * 16 + enemy.elitePulse) % 8
    case 'ironback_beetle':
      if (enemy.behaviorPhase === 'windup') {
        return enemy.phaseTimer > BEETLE_WINDUP_TIME / 2 ? 4 : 5
      }
      if (enemy.behaviorPhase === 'charge') return 6 + Math.floor(enemy.phaseTimer * 16) % 2
      return Math.floor(enemy.stridePhase)
    case 'hex_acolyte':
      if (enemy.phaseTimer > 0) return 7
      if (enemy.abilityCooldown <= 0.45 &&
          Math.hypot(player.x - enemy.x, player.y - enemy.y) <= HEX_CAST_RANGE) {
        return enemy.abilityCooldown > 0.3 ? 4 : enemy.abilityCooldown > 0.15 ? 5 : 6
      }
      return Math.floor(enemy.behaviorAge * 5 + enemy.stridePhase) % 4
    case 'bat_queen':
      return Math.floor(enemy.bossPulse * 3) % 8
    case 'lich_king':
      return Math.floor(enemy.bossPulse * 1.5) % 8
    case 'rat_big':
      return 4 + Math.floor(enemy.stridePhase)
    default:
      return Math.floor(enemy.stridePhase)
  }
}

export function drawEnemies(cam) {
  for (const enemy of entities.enemies) {
    const x = enemy.x - cam.x
    const y = enemy.y - cam.y
    const r = enemy.r
    const key = enemy.kind === 'voidlord' ? 'watcher' : enemy.kind || enemy.spriteKey
    const sprite = enemySpriteMap[key]
    drawEnemyBehaviorTelegraph(enemy, cam)
    shadow(x, y, r)
    if (enemy.isBoss) {
      drawSprite(fx.sigil, x, y, (r + 14) * 2, state.elapsed * 0.45)
    }
    if (enemy.isElite) {
      const color = affixColors[enemy.affix]
      ring(x, y, r + 7, color, 1.7)
      drawSprite(icons[enemy.affix], x, y - r - 7, 13)
    }
    if (enemy.shockTimer > 0) {
      drawSprite(fx.pulse, x, y, (r + 6) * 2, enemy.shockTimer * 3)
    }

    const rat = key === 'rat_small' || key === 'rat_big'
    const bat = key === 'ash_bat'
    const locked = (bat || key === 'ironback_beetle') && enemy.behaviorPhase !== 'seek'
    const flying = (bat && !locked) || key === 'hex_acolyte' || key === 'bat_queen'
    const lift = flying || enemy.kind ? 2 * Math.sin(state.elapsed * 6 + enemy.elitePulse) : 0
    const size = r * (bat || key === 'bat_queen' ? 3 : enemy.isBoss || rat ? 2.65 : 2.5)
    const sheet = rat ? sheets.rats : bat ? sheets.bat : sheets[key]
    const frame = enemyFrame(enemy, key)
    const left = locked ? enemy.chargeX < 0 : enemy.kind === 'goblin' ? enemy.vx < 0 : player.x < enemy.x
    if (enemy.freeze > 0 || state.run.stop > 0) ring(x, y, r + 3, '#85efff', 2)
    if (enemy.kind === 'voidlord') {
      drawSprite(icons.crown, x, y - r, 32)
      ring(x, y, r + 11, '#c987ff', 2)
    }
    if (enemy.flash > 0) ctx.filter = 'brightness(4)'
    if (!drawSprite(sprite, x, y + lift, size, 0, left, sheet, frame)) {
      disc(x, y, r, '#d68280')
    }
    if (enemy.flash > 0) ctx.filter = 'none'
  }
}

export function drawPlayer(cam) {
  const x = player.x - cam.x
  const y = player.y - cam.y
  shadow(x, y, player.r)
  const frame = player.runDistance > 0
    ? 4 + Math.floor(player.runDistance / 15) % 4
    : Math.floor(state.elapsed * 3) % 4
  const key = player.character.sprite
  if (state.run.skin) ctx.filter = state.run.skin === 1 ? "hue-rotate(140deg)" : "sepia(1) saturate(4)"
  if (!drawSprite(playerSprites[key], x, y, player.r * 3, 0, player.facingLeft, sheets[key], frame)) {
    disc(x, y, player.r, '#68ffe2')
  }
  if (state.run.skin) ctx.filter = 'none'
}

export function drawPlayerHpRing(cam) {
  const x = player.x - cam.x
  const y = player.y - cam.y
  const radius = player.r + 7
  const hpRatio = Math.max(0, player.hp / player.maxHp)
  ring(x, y, radius, '#070d20dc', 4)
  ctx.strokeStyle = hpRatio < 0.3 ? '#ff516f' : '#52f5c7'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hpRatio)
  ctx.stroke()
}
