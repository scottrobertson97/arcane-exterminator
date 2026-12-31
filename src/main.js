import { updateEnemyEffects } from './systems/world/enemyEffects.js'
import { drawEnemyProjectiles, drawEnemyBursts } from './systems/render/hostile.js'
import { drawDefeats } from './systems/render/defeats.js'
import { updateWeaponEffects } from './systems/world/weaponEffects.js'
import { drawStreams, drawImpacts } from './systems/render/weaponEffects.js'
import { bindCampaign, renderCampaignHud, renderReport } from './systems/ui/campaign.js'
import { achievements, bestiary, stages, difficulties } from './data/campaign.js'
import { playSound, startMusic } from './core/sound.js'
import { checkMilestones, record, unlocked } from './systems/progression/collection.js'
import { updateArsenal, updateTalent } from './systems/combat/arsenal.js'
import { announce, updateHazards } from './systems/world/encounters.js'
import { updateTreasure } from './systems/world/treasure.js'
import { drawArsenal, drawDanger, drawNumbers } from './systems/render/campaign.js'
import { bindHeroSelect, showHeroSelect } from './systems/ui/heroSelect.js'
import { bindStatsPanel, closeStats } from './systems/ui/stats.js'
import { itemIcon, pairIcons } from './systems/ui/icons.js'
import {
  BOSS_WAVE_INTERVAL,
  MAX_ENEMIES,
  STAGE_DURATION,
  STAGE_WAVE_COUNT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './config/constants.js'
import {
  controlsBack,
  heroSelect,
  ctx,
  levelup,
  menuButtons,
  menuOverlay,
  menuPanels,
  metaPanel,
  recipeList,
  runSummary as runSummaryUi,
  zoomControls,
} from './core/dom.js'
import { music } from './core/assets.js'
import { camera, resizeCanvas, setZoomIndex } from './core/camera.js'
import { configureLoop, loop } from './core/loop.js'
import { clamp } from './core/utils.js'
import { installTestApi } from './core/testApi.js'
import { evolutionDefs } from './data/evolutions.js'
import { getEvolutionParts } from './systems/progression/build.js'
import { getWaveConfig, getWaveNumber } from './data/waves.js'
import {
  input,
  entities,
  player,
  state,
  SCREEN_STATES,
  timers,
  zoomState,
} from './state/gameState.js'
import { resetGame } from './state/reset.js'
import { formatTime, updateHud } from './systems/ui/hud.js'
import { setShowLevelUpHandler as setXpShowLevelUpHandler } from './systems/progression/xp.js'
import {
  openStatUpgradeFromQueue,
  setShowLevelUpHandler as setRelicShowLevelUpHandler,
} from './systems/progression/relicMenu.js'
import {
  setOpenStatUpgradeFromQueueHandler,
  showLevelUp,
} from './systems/progression/upgradesMenu.js'
import {
  META_RANK_CAP,
  applyMetaBonuses,
  awardRunShards,
  buildMetaBonusText,
  canPurchaseMetaRank,
  describeMetaNode,
  getMetaRank,
  getNextMetaCost,
  loadSave,
  metaNodes,
  purchaseMetaRank,
  resetSaveProgress,
  saveProgress,
} from './systems/progression/metaProgression.js'
import {
  fireProjectiles,
  updateBullets,
} from './systems/combat/projectiles.js'
import {
  castGravityWell,
  chainLightning,
  deployArcMines,
  novaShockwave,
  pulseShockwave,
} from './systems/combat/abilities.js'
import { updateOrbitCaches } from './systems/combat/orbitals.js'
import {
  spawnEnemy,
  spawnEnemyPack,
  spawnMiniBoss,
  spawnStageItems,
} from './systems/world/spawning.js'
import { updateEnemies } from './systems/world/enemies.js'
import { updateEnemyProjectiles } from './systems/world/enemyProjectiles.js'
import {
  updateHealthPackCollisions,
  updateRelicCollisions,
  updateRelicSpawner,
  updateStageItemCollisions,
  updateXpOrbs,
} from './systems/world/pickups.js'
import {
  updateChainArcs,
  updateMines,
  updateParticles,
  updatePulseEffects,
  updateTrails,
  updateVortexes,
} from './systems/world/effects.js'
import { bindInputHandlers } from './systems/input/controls.js'
import { beginFrame, endWorldTransform } from './systems/render/frame.js'
import { drawWorldBackground } from './systems/render/world.js'
import {
  drawChainArcLines,
  drawParticles,
  drawPulseRings,
  drawShockLinks,
  drawTrailPatches,
  drawVortexRings,
  drawXpOrbs,
} from './systems/render/effects.js'
import {
  drawBladeOrbits,
  drawBullets,
  drawEnemies,
  drawHealthPacks,
  drawMines,
  drawPlayer,
  drawPlayerHpRing,
  drawRelics,
  drawSolarOrbits,
  drawStageItems,
} from './systems/render/entities.js'
import { drawMinimap } from './systems/render/minimap.js'

setXpShowLevelUpHandler(showLevelUp)
setRelicShowLevelUpHandler(showLevelUp)
setOpenStatUpgradeFromQueueHandler(openStatUpgradeFromQueue)

let saveData = loadSave()
state.book = saveData.book

function persistCollection() {
  if (!state.bookDirty) return
  saveData.book = state.book
  saveData = saveProgress(saveData)
  state.bookDirty = false
}

function refreshMetaBonusText() {
  state.metaBonusText = buildMetaBonusText(saveData.metaRanks)
}

function setMenuPanel(panel) {
  if (!menuPanels.title || !menuPanels.meta || !menuPanels.controls) return

  heroSelect.form.classList.toggle('hidden', panel !== SCREEN_STATES.CHARACTERS)
  menuPanels.title.classList.toggle('hidden', panel !== SCREEN_STATES.TITLE)
  menuPanels.meta.classList.toggle('hidden', panel !== SCREEN_STATES.META)
  menuPanels.controls.classList.toggle('hidden', panel !== SCREEN_STATES.CONTROLS)
}

function setScreen(screen) {
  const prevScreen = state.screen
  if (prevScreen === SCREEN_STATES.RUNNING && screen !== SCREEN_STATES.RUNNING) {
    state.menuCamX = player.x
    state.menuCamY = player.y
  }

  state.screen = screen
  state.running = screen === SCREEN_STATES.RUNNING
  document.getElementById('combat-strip').classList.toggle('hidden', !state.running)

  if (!state.running) {
    state.paused = false
    input.mouseActive = false
    levelup.classList.add('hidden')
  }

  const showMenuOverlay =
    screen === SCREEN_STATES.TITLE ||
    screen === SCREEN_STATES.CHARACTERS ||
    screen === SCREEN_STATES.META ||
    screen === SCREEN_STATES.CONTROLS

  if (menuOverlay) {
    menuOverlay.classList.toggle('hidden', !showMenuOverlay)
  }

  if (runSummaryUi.overlay) {
    runSummaryUi.overlay.classList.toggle('hidden', screen !== SCREEN_STATES.RUN_SUMMARY)
  }

  setMenuPanel(showMenuOverlay ? screen : null)
}

function renderMetaPanel() {
  if (!metaPanel.list || !metaPanel.shards) return

  metaPanel.shards.textContent = `${saveData.shards}`
  if (metaPanel.lifetime) {
    const lifetime = saveData.lifetime
    metaPanel.lifetime.textContent = `Runs ${lifetime.runs} • Clears ${lifetime.victories} • Best Wave ${lifetime.bestWave}`
  }
  metaPanel.list.innerHTML = ''

  for (const node of metaNodes) {
    const rank = getMetaRank(saveData, node.id)
    const nextCost = getNextMetaCost(node, rank)
    const row = document.createElement('div')
    row.className = 'meta-row'
    if (rank >= META_RANK_CAP) row.classList.add('maxed')

    const body = document.createElement('div')
    body.className = 'meta-row-main'

    const name = document.createElement('div')
    name.className = 'meta-name'
    name.textContent = node.label
    name.prepend(itemIcon(node.id))

    const rankEl = document.createElement('div')
    rankEl.className = 'meta-rank'
    rankEl.textContent = `Rank ${rank}/${META_RANK_CAP}`

    const desc = document.createElement('div')
    desc.className = 'meta-desc'
    desc.textContent =
      rank >= META_RANK_CAP ? 'Max rank reached' : describeMetaNode(node, rank)

    const cost = document.createElement('div')
    cost.className = 'meta-cost'
    cost.textContent =
      rank >= META_RANK_CAP ? 'Cost: MAX' : `Cost: ${nextCost} shards`

    const buyBtn = document.createElement('button')
    buyBtn.className = 'meta-buy'
    buyBtn.textContent = rank >= META_RANK_CAP ? 'MAX' : `Buy (${nextCost})`
    buyBtn.disabled =
      rank >= META_RANK_CAP || !canPurchaseMetaRank(saveData, node.id)

    buyBtn.addEventListener('click', () => {
      if (!purchaseMetaRank(saveData, node.id)) return
      saveData = saveProgress(saveData)
      refreshMetaBonusText()
      renderMetaPanel()
    })

    body.appendChild(name)
    body.appendChild(rankEl)
    body.appendChild(desc)
    body.appendChild(cost)
    row.appendChild(body)
    row.appendChild(buyBtn)

    metaPanel.list.appendChild(row)
  }
}

function openTitleScreen() {
  setScreen(SCREEN_STATES.TITLE)
}

function openMetaScreen() {
  renderMetaPanel()
  setScreen(SCREEN_STATES.META)
}

function openControlsScreen() {
  recipeList.replaceChildren()
  for (const recipe of evolutionDefs) {
    const { weapon, passive } = getEvolutionParts(recipe)
    const row = document.createElement('div')
    const name = document.createElement('strong')
    const known = unlocked('recipe-' + recipe.id)
    name.textContent = known ? recipe.name : 'Undiscovered'
    row.append(itemIcon(known ? recipe.id : weapon.id), name, pairIcons(weapon, passive))
    recipeList.appendChild(row)
  }
  setScreen(SCREEN_STATES.CONTROLS)
}

function updateTime(dt) {
  state.elapsed += dt
}

function updatePlayerMovement(dt) {
  const startX = player.x
  const startY = player.y
  let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0)

  if (input.mouseActive) {
    const mx = input.mouseX - player.x
    const my = input.mouseY - player.y
    const dist = Math.hypot(mx, my)
    if (dist > 6) {
      moveX = mx / dist
      moveY = my / dist
    } else {
      moveX = 0
      moveY = 0
    }
  }

  const mag = Math.hypot(moveX, moveY) || 1
  const run = state.run
  const speed = player.speed * (run.root > 0 ? 0.22 : 1)
  const steering = run.stage.id === 'ice' ? 1 - Math.exp(-dt * 5.5) : 1
  run.iceX += (speed * moveX / mag - run.iceX) * steering
  run.iceY += (speed * moveY / mag - run.iceY) * steering
  player.x += run.iceX * dt
  player.y += run.iceY * dt

  player.x = clamp(player.x, player.r, WORLD_WIDTH - player.r)
  player.y = clamp(player.y, player.r, WORLD_HEIGHT - player.r)
  const distanceMoved = Math.hypot(player.x - startX, player.y - startY)
  player.isMoving = distanceMoved > 0.5
  if (Math.abs(moveX) > 0.01) player.facingLeft = moveX < 0
  updateTalent(distanceMoved)
  player.runDistance = distanceMoved > 0 ? player.runDistance + distanceMoved : 0
}

function updatePlayerRecovery(dt) {
  if (player.recovery <= 0 || player.hp <= 0 || player.hp >= player.maxHp) return
  player.hp = Math.min(player.maxHp, player.hp + player.recovery * dt)
}

function updateWeaponFiring(dt) {
  const { bullets, frost, starfall, mines, vortex, pulse, nova, chain } = player.weapons
  if (bullets) fireProjectiles(dt, bullets, 'shoot', bullets.evolution ? 'inferno' : 'fire')
  if (frost) fireProjectiles(dt, frost, 'frost', frost.evolution ? 'glacial' : 'frost')
  if (starfall) fireProjectiles(dt, starfall, 'starfall', 'starfall', true)
  if (mines) deployArcMines(dt, mines)
  if (vortex) castGravityWell(dt, vortex)
  if (pulse && (timers.pulse -= dt) <= 0) {
    playSound('pulse')
    pulseShockwave(pulse)
    timers.pulse = pulse.cooldown
  }
  if (nova && (timers.nova -= dt) <= 0) {
    playSound('nova')
    novaShockwave(nova)
    timers.nova = nova.cooldown
  }
  if (chain && (timers.chain -= dt) <= 0) {
    playSound('chain')
    chainLightning(chain)
    timers.chain = chain.cooldown
  }
}

function updateEnemySpawner(dt) {
  timers.spawn -= dt
  const wave = getWaveNumber(state.elapsed, state.waveDuration)
  const waveConfig = getWaveConfig(wave)

  if (state.activeWave !== wave) {
    state.activeWave = wave
    timers.spawn = 0
    state.noticeText = `Wave ${wave} / ${STAGE_WAVE_COUNT}${waveConfig.event ? ' — surge incoming' : ''}`
    state.noticeExpiresAt = state.elapsed + 2.8

    if (waveConfig.event) {
      const availableSlots = Math.max(0, MAX_ENEMIES - entities.enemies.length)
      const count = Math.min(availableSlots, waveConfig.event.count)
      spawnEnemyPack(count, {
        tier2Chance: waveConfig.tier2Chance,
        enemyMix: waveConfig.event.enemyMix || waveConfig.enemyMix,
        hpMultiplier: waveConfig.event.hpMultiplier || waveConfig.hpMultiplier || 1,
        speedMultiplier:
          waveConfig.event.speedMultiplier || waveConfig.speedMultiplier || 1,
        eventSpawn: true,
      })
    }
  }

  while (wave >= state.nextBossWave) {
    const boss = spawnMiniBoss(state.nextBossWave)
    announce(bestiary[boss.kind][0] + ' approaches', 2.4)
    playSound('roar', 0.32)
    state.noticeText = `Wave ${state.nextBossWave} guardian inbound — defeat it for a cache`
    state.noticeExpiresAt = state.elapsed + 3.4
    state.nextBossWave += BOSS_WAVE_INTERVAL
  }

  if (timers.spawn <= 0 && entities.enemies.length < MAX_ENEMIES) {
    const deficit = Math.max(0, waveConfig.minAlive - entities.enemies.length)
    const spawnCount = deficit > 0 ? Math.min(3, 1 + Math.floor(deficit / 18)) : 1
    const availableSlots = MAX_ENEMIES - entities.enemies.length
    for (let i = 0; i < Math.min(spawnCount, availableSlots); i += 1) {
      spawnEnemy({
        tier2Chance: waveConfig.tier2Chance,
        enemyMix: waveConfig.enemyMix,
        hpMultiplier: waveConfig.hpMultiplier || 1,
        speedMultiplier: waveConfig.speedMultiplier || 1,
      })
    }
    timers.spawn = waveConfig.spawnInterval / player.modifiers.curse
  }
}

function showRunSummary(result = 'defeat') {
  const wave = getWaveNumber(state.elapsed, state.waveDuration)
  const elapsedSeconds = Math.max(0, state.elapsed)
  const victory = result === 'victory'
  if (victory) {
    record('clear')
    if (state.run.difficulty.name === 'Veteran') record('veteran')
    record('ember-' + player.character.id)
    record('cleared-' + state.run.stage.id)
  }
  saveData.book = state.book
  renderReport()
  const earnedShards = awardRunShards(
    saveData,
    elapsedSeconds,
    wave,
    victory,
    state.bonusShards,
    state.run.difficulty.reward,
  )
  saveData = saveProgress(saveData)

  state.runResult = result
  runSummaryUi.hero.textContent = player.character.name
  if (runSummaryUi.result) {
    runSummaryUi.result.textContent = victory ? 'Stage Cleared' : 'Defeated'
    runSummaryUi.result.classList.toggle('summary-victory', victory)
  }
  if (runSummaryUi.wave) runSummaryUi.wave.textContent = `${wave}`
  if (runSummaryUi.time) runSummaryUi.time.textContent = formatTime(elapsedSeconds)
  if (runSummaryUi.level) runSummaryUi.level.textContent = `${player.level}`
  if (runSummaryUi.kills) runSummaryUi.kills.textContent = `${state.kills}`
  if (runSummaryUi.evolutions) {
    runSummaryUi.evolutions.textContent = `${state.evolutionCount}`
  }
  if (runSummaryUi.shards) runSummaryUi.shards.textContent = `${earnedShards}`
  if (runSummaryUi.total) runSummaryUi.total.textContent = `${saveData.shards}`

  state.paused = false
  input.mouseActive = false
  levelup.classList.add('hidden')
  setScreen(SCREEN_STATES.RUN_SUMMARY)

  music.pause()
  music.currentTime = 0
}

function checkGameOver() {
  if (player.hp > 0) return
  showRunSummary('defeat')
}

function checkStageComplete() {
  if (state.elapsed < STAGE_DURATION) return false
  state.elapsed = STAGE_DURATION
  entities.enemies.length = 0
  entities.enemyProjectiles.length = 0
  showRunSummary('victory')
  return true
}

function updateMenuCameraDrift(dt) {
  const halfW = zoomState.viewWidth / 2
  const halfH = zoomState.viewHeight / 2
  const minX = halfW
  const maxX = Math.max(minX, WORLD_WIDTH - halfW)
  const minY = halfH
  const maxY = Math.max(minY, WORLD_HEIGHT - halfH)

  state.menuCamX += state.menuCamVX * dt
  state.menuCamY += state.menuCamVY * dt

  if (state.menuCamX <= minX || state.menuCamX >= maxX) {
    state.menuCamX = clamp(state.menuCamX, minX, maxX)
    state.menuCamVX *= -1
  }

  if (state.menuCamY <= minY || state.menuCamY >= maxY) {
    state.menuCamY = clamp(state.menuCamY, minY, maxY)
    state.menuCamVY *= -1
  }
}

function update(dt) {
  if (state.screen !== SCREEN_STATES.RUNNING) {
    updateMenuCameraDrift(dt)
    return
  }

  if (state.paused) return

  const run = state.run
  for (const key of ['frenzy', 'root', 'stop', 'bannerTime']) run[key] = Math.max(0, run[key] - dt)
  run.shake = Math.max(0, run.shake - dt * 17)
  for (let i = entities.numbers.length - 1; i >= 0; i--) {
    if ((entities.numbers[i].life -= dt) <= 0) entities.numbers.splice(i, 1)
  }
  updateTime(dt)
  updateWeaponEffects()
  updateEnemyEffects()
  if (checkStageComplete()) return
  updatePlayerMovement(dt)
  updatePlayerRecovery(dt)
  updateRelicSpawner(dt)
  const attackTime = dt * (run.frenzy ? 2 : 1)
  updateOrbitCaches(attackTime)
  updateWeaponFiring(attackTime)
  updateArsenal(dt, attackTime)
  if (!run.stop) {
    updateEnemySpawner(dt)
    updateHazards(dt)
  }
  updateEnemies(dt)
  if (!run.stop) updateEnemyProjectiles(dt)
  updateBullets(dt)
  updateMines(dt)
  updateTrails(dt)
  updateVortexes(dt)
  updateParticles(dt)
  updateTreasure(dt)
  updateRelicCollisions(dt)
  updateStageItemCollisions(dt)
  updateHealthPackCollisions(dt)
  updateXpOrbs(dt)
  updatePulseEffects(dt)
  updateChainArcs(dt)
  checkMilestones(player)
  persistCollection()
  renderCampaignHud()
  checkGameOver()
}

function draw() {
  if (!menuOverlay.classList.contains('hidden')) return
  beginFrame()
  const cam = camera()
  drawWorldBackground(cam)
  drawDefeats(cam)
  drawXpOrbs(cam)
  drawDanger(cam)
  drawTrailPatches(cam)
  drawVortexRings(cam)
  drawPulseRings(cam)
  drawChainArcLines(cam)
  drawBladeOrbits(cam)
  drawSolarOrbits(cam)
  drawMines(cam)
  drawStreams(cam)
  drawArsenal(cam)
  drawBullets(cam)
  drawParticles(cam)
  drawStageItems(cam)
  drawRelics(cam)
  drawHealthPacks(cam)
  drawShockLinks(cam)
  drawEnemies(cam)
  drawImpacts(cam)
  drawEnemyBursts(cam)
  drawEnemyProjectiles(cam)
  drawPlayer(cam)
  drawPlayerHpRing(cam)
  drawNumbers(cam)
  endWorldTransform()
  drawMinimap()

  if (state.screen !== SCREEN_STATES.RUNNING) {
    ctx.fillStyle = 'rgba(11, 12, 15, 0.45)'
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  }
}

function openHeroSelect() {
  setScreen(SCREEN_STATES.CHARACTERS)
  showHeroSelect(player.character)
}

function startRun(characterId) {
  closeStats()
  const { stage, mode, skin } = state.selection
  resetGame(characterId, stages[stage], difficulties[mode], skin)
  renderCampaignHud()
  applyMetaBonuses(saveData.metaRanks)
  spawnStageItems()
  state.paused = false
  setScreen(SCREEN_STATES.RUNNING)
  startMusic(state.run.stage)
}

function onEscapePressed() {
  if (
    state.screen === SCREEN_STATES.CHARACTERS ||
    state.screen === SCREEN_STATES.META ||
    state.screen === SCREEN_STATES.CONTROLS ||
    state.screen === SCREEN_STATES.RUN_SUMMARY
  ) {
    openTitleScreen()
  }
}

function resetMetaSave() {
  const confirmed = window.confirm(
    'Reset all shards, permanent upgrades, unlocks, collection entries and run records? This cannot be undone.',
  )
  if (!confirmed) return

  saveData = resetSaveProgress()
  state.book = saveData.book
  Object.assign(state.selection, { stage: 0, mode: 0, skin: 0 })
  refreshMetaBonusText()
  renderMetaPanel()
}

bindInputHandlers()
bindStatsPanel()
bindCampaign()
bindHeroSelect(startRun, openTitleScreen)

if (menuButtons.play) menuButtons.play.addEventListener('click', openHeroSelect)
if (menuButtons.meta) menuButtons.meta.addEventListener('click', openMetaScreen)
if (menuButtons.controls)
  menuButtons.controls.addEventListener('click', openControlsScreen)
if (metaPanel.back) metaPanel.back.addEventListener('click', openTitleScreen)
if (metaPanel.reset) metaPanel.reset.addEventListener('click', resetMetaSave)
if (controlsBack) controlsBack.addEventListener('click', openTitleScreen)
runSummaryUi.play.addEventListener('click', () => startRun(player.character.id))
runSummaryUi.change.addEventListener('click', openHeroSelect)
if (runSummaryUi.meta) runSummaryUi.meta.addEventListener('click', openMetaScreen)
if (zoomControls.out) {
  zoomControls.out.addEventListener('click', () => setZoomIndex(zoomState.index - 1))
}
if (zoomControls.in) {
  zoomControls.in.addEventListener('click', () => setZoomIndex(zoomState.index + 1))
}

window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
  onEscapePressed()
})

window.addEventListener('resize', resizeCanvas)
resizeCanvas()
refreshMetaBonusText()
renderMetaPanel()
openTitleScreen()
installTestApi({ startRun })

configureLoop({ update, draw, updateHud })
requestAnimationFrame(loop)
