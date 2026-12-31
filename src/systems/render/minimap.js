import { WORLD_HEIGHT, WORLD_WIDTH } from '../../config/constants.js'
import { courtyard, maps, icons, relicSprite } from '../../core/assets.js'
import { ctx } from '../../core/dom.js'
import { entities, player, state } from '../../state/gameState.js'
import { disc, drawSprite } from './sprite.js'

export function drawMinimap() {
  const compact = ctx.canvas.width < 740 || ctx.canvas.height < 480
  const width = compact ? 96 : 162
  const height = width * WORLD_HEIGHT / WORLD_WIDTH
  const scale = width / WORLD_WIDTH
  const size = compact ? 12 : 17

  ctx.save()
  ctx.translate(ctx.canvas.width - width - (compact ? 10 : 16), compact ? 10 : 16)
  ctx.fillStyle = '#0a1022'
  ctx.fillRect(-3, -3, width + 6, height + 6)
  const map = maps[state.run.stage.id] || courtyard
  if (map.naturalWidth) ctx.drawImage(map, 0, 0, width, height)
  ctx.strokeStyle = '#b48b52'
  ctx.lineWidth = 1
  ctx.strokeRect(-0.5, -0.5, width + 1, height + 1)

  for (const e of entities.enemies) {
    if (e.isBoss || e.kind === 'goblin') disc(e.x * scale, e.y * scale, 3, e.isBoss ? '#ff586f' : '#f6cf43')
  }
  for (const relic of entities.relics) {
    const sprite = relic.source === 'boss' ? icons.crown : relicSprite
    const x = relic.x * scale
    const y = relic.y * scale
    if (!drawSprite(sprite, x, y, size * 0.8)) disc(x, y, 3, '#ffd587')
  }
  for (const item of entities.stageItems) {
    const x = item.x * scale
    const y = item.y * scale
    if (!drawSprite(icons[item.upgradeId], x, y, size)) disc(x, y, 3, item.color)
  }

  disc(player.x * scale, player.y * scale, 5, '#090c18')
  disc(player.x * scale, player.y * scale, 3.5, '#50ffde')
  disc(player.x * scale, player.y * scale, 1.7, '#fff')
  ctx.restore()
}
