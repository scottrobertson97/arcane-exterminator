import { music } from './assets.js'
import { state } from '../state/gameState.js'

const clips = {}
const cues = {
  bullets: ['fire', 1], frost: ['icehit', 1.3], starfall: ['icehit', 0.75],
  blades: ['steel', 1.3], solar: ['bell', 1.7], pulse: ['boom', 1.4],
  nova: ['magic', 1.2], chain: ['zap', 1], mines: ['slam', 1],
  trail: ['pop', 0.6], vortex: ['magic', 0.6], scythe: ['steel', 0.8],
  familiar: ['fire', 1.7], lance: ['zap', 0.7], hammer: ['boom', 0.8],
  poison: ['pop', 1], bone: ['tick', 0.8], bible: ['bell', 1.25], rift: ['tick', 1.5],
}

export function playSound(id, volume = 0.19) {
  const run = state.run
  if (state.muted || run.sounds[id] > state.elapsed) return
  run.sounds[id] = state.elapsed + (id === 'xp' ? 0.045 : 0.18)
  const [sample, rate] = cues[id] || [id, 1]
  const clip = clips[id] ||= new Audio('audio/' + sample + '.wav')
  clip.preservesPitch = false
  if (id === 'xp') {
    run.xpTone = state.elapsed - run.lastXp < 0.35 ? Math.min(run.xpTone + 1, 10) : 0
    run.lastXp = state.elapsed
  }
  clip.volume = volume
  clip.playbackRate = id === 'xp' ? 0.85 + run.xpTone * 0.09 : rate
  clip.currentTime = 0
  clip.play().catch(() => {})
}

export function toggleSound(button) {
  state.muted = !state.muted
  music.muted = state.muted
  for (const clip of Object.values(clips)) clip.muted = state.muted
  button.textContent = state.muted ? 'Sound off' : 'Sound on'
}

export function startMusic(stage) {
  const src = stage.id === 'world' ? 'Glinting Gold.wav' : 'audio/' + stage.id + '.mp3'
  if (music.getAttribute('src') !== src) music.src = src
  music.currentTime = 0
  music.play().catch(() => {})
}
