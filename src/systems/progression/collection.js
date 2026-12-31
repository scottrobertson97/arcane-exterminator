import { state } from '../../state/gameState.js'
import { achievements } from '../../data/campaign.js'

export function unlocked(key) {
  return !key || state.book.includes(key)
}

export function record(key) {
  if (unlocked(key)) return
  state.book.push(key)
  state.bookDirty = true
  if (key.startsWith('moon-')) state.run.unlocks.push('Moonlit skin')
  if (key.startsWith('ember-')) state.run.unlocks.push('Ember skin')
  const achievement = achievements.find(a => a[0] === key)
  if (achievement) {
    state.run.unlocks.push(achievement[3])
    state.noticeText = achievement[1] + '  ★  ' + achievement[3] + ' unlocked'
    state.noticeExpiresAt = state.elapsed + 3
  }
}

export function checkMilestones(hero) {
  if (state.kills) record('first')
  if (state.kills >= 50) record('hunter')
  if (state.kills >= 150) record('bones')
  if (state.activeWave >= 3) record('storm')
  if (hero.level >= 10) record('scholar')
  if (state.activeWave >= 5) record('moon-' + hero.character.id)
}
