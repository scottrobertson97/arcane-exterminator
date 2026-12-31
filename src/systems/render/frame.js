import { ctx } from '../../core/dom.js'
import { state, zoomState } from '../../state/gameState.js'

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

export function beginFrame() {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.imageSmoothingEnabled = true
  ctx.save()
  if (state.run.shake && !reducedMotion.matches) {
    ctx.translate(Math.sin(state.elapsed * 101) * state.run.shake, Math.cos(state.elapsed * 83) * state.run.shake)
  }
  ctx.scale(zoomState.zoom, zoomState.zoom)
}

export function endWorldTransform() {
  ctx.restore()
}
