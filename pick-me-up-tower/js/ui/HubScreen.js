/**
 * HubScreen — main navigation hub.
 *
 * Shows currency bar, current floor info, and nav buttons:
 * Enter Tower, Manage Roster, Summon Heroes, Settings.
 */
import { gameState } from '../core/GameState.js';
import { navigation } from '../systems/NavigationSystem.js';
import { screenManager, ScreenManager } from './ScreenManager.js';
import { eventBus } from '../core/EventBus.js';

export function initHubScreen() {
  renderHub();

  // Subscribe to state changes for live updates
  const unsub = eventBus.on('STATE_CHANGED', () => renderHub());
  screenManager.track(unsub);

  // Bind navigation buttons
  document.getElementById('btn-tower')?.addEventListener('click', () => navigation.goTo('tower-select'));
  document.getElementById('btn-roster')?.addEventListener('click', () => navigation.goTo('roster'));
  document.getElementById('btn-summon')?.addEventListener('click', () => navigation.goTo('summon'));
  document.getElementById('btn-settings')?.addEventListener('click', () => navigation.goTo('settings'));
}

function renderHub() {
  const state = gameState.get();
  ScreenManager.setText('hub-gold', ScreenManager.formatNumber(state.player.totalGold));
  ScreenManager.setText('hub-gems', ScreenManager.formatNumber(state.player.totalGems));
  ScreenManager.setText('hub-current-floor', state.maxClearedFloor > 0 ? String(state.maxClearedFloor + 1) : '1');
  ScreenManager.setText('hub-highest-floor', String(state.maxClearedFloor));
  ScreenManager.setText('hub-hero-count', String(state.roster.filter(h => h.isAlive).length));
  ScreenManager.setText('hub-total-summons', String(state.player.totalSummons));
}
