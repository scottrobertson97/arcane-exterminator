import { ctx } from '../../core/dom.js'

// Sheets have four square frames per row, read left to right. Keep the
// original still as a fallback while the sheet loads or if it is missing.
export function drawSprite(image, x, y, size, angle = 0, flip = false, sheet = null, frame = 0) {
  const animated = sheet?.naturalWidth > 0
  if (!animated && !image?.naturalWidth) return false
  const transform = angle || flip
  if (transform) {
    ctx.save()
    ctx.translate(x, y)
    if (angle) ctx.rotate(angle)
    if (flip) ctx.scale(-1, 1)
    x = 0
    y = 0
  }
  const left = x - size / 2
  const top = y - size / 2
  if (animated) {
    const side = sheet.naturalWidth / 4
    const sx = (frame % 4) * side
    const sy = Math.floor(frame / 4) * side
    ctx.drawImage(sheet, sx, sy, side, side, left, top, size, size)
  } else {
    ctx.drawImage(image, left, top, size, size)
  }
  if (transform) ctx.restore()
  return true
}

export function disc(x, y, radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function ring(x, y, radius, color, width = 1) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.stroke()
}
