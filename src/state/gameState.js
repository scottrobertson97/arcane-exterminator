import { newRun } from '../data/campaign.js'
import { initialBuild, refreshStats } from '../systems/combat/scaling.js'
import { canvas } from '../core/dom.js'
import { WORLD_WIDTH, WORLD_HEIGHT, zoomLevels } from '../config/constants.js'

export const SCREEN_STATES = Object.freeze({
  TITLE: 'title',
  CHARACTERS: 'characters',
  META: 'meta',
  CONTROLS: 'controls',
  RUNNING: 'running',
  RUN_SUMMARY: 'runSummary',
})

export const zoomState = {
  index: 1,
  zoom: zoomLevels[1],
  viewWidth: canvas.width / zoomLevels[1],
  viewHeight: canvas.height / zoomLevels[1],
}

export const state = {
  run: newRun(),
  book: [],
  bookDirty: false,
  muted: false,
  selection: { stage: 0, mode: 0, skin: 0 },
  screen: SCREEN_STATES.TITLE,
  running: false,
  paused: false,
  lastTime: 0,
  elapsed: 0,
  waveDuration: 30,
  activeWave: 0,
  nextBossWave: 5,
  pendingLevels: 0,
  pendingStatUps: 0,
  pendingRelicRarities: [],
  comboKills: 0,
  comboExpiresAt: 0,
  comboXpMultiplier: 1,
  kills: 0,
  bossesDefeated: 0,
  evolutionCount: 0,
  stageItemsCollected: 0,
  bonusShards: 0,
  runResult: null,
  noticeText: '',
  noticeExpiresAt: 0,
  menuCamX: WORLD_WIDTH / 2,
  menuCamY: WORLD_HEIGHT / 2,
  menuCamVX: 34,
  menuCamVY: 24,
  metaBonusText: 'Perm: HP +0% SPD +0% DMG +0% ROF +0% XP +0%',
}

export const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  mouseActive: false,
  mouseX: 0,
  mouseY: 0,
}

export const player = {
  x: WORLD_WIDTH / 2,
  y: WORLD_HEIGHT / 2,
  r: 12,
  speed: 180,
  isMoving: false,
  facingLeft: false,
  runDistance: 0,
  maxHp: 100,
  hp: 100,
  ...initialBuild(),
}
refreshStats(player)

export const entities = {
  strikes: [], hazards: [], drops: [], numbers: [],
  bullets: [],
  enemies: [],
  enemyProjectiles: [],
  hostileEffects: [],
  defeats: [],
  orbs: [],
  mines: [],
  trails: [],
  vortexes: [],
  relics: [],
  healthPacks: [],
  stageItems: [],
  pulses: [],
  particles: [],
  streams: [],
  impacts: [],
  chainArcs: [],
}

export const orbitCache = {
  blades: [],
  solars: [],
}

export const timers = {
  shoot: 0,
  starfall: 0,
  spawn: 0,
  mines: 0,
  trail: 0,
  vortex: 0,
  pulse: 0,
  nova: 0,
  frost: 0,
  chain: 0,
  relic: 0,
}
