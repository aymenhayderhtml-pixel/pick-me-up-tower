/**
 * SummonScreen — gacha summon interface.
 *
 * Shows currency, single/multi summon buttons, and results display.
 * Uses SummonSystem for all gacha logic — no probabilities in UI code.
 */
import { gameState } from '../core/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { navigation } from '../systems/NavigationSystem.js';
import { SummonSystem } from '../systems/SummonSystem.js';
import { HeroSystem } from '../systems/HeroSystem.js';
import { screenManager, ScreenManager } from './ScreenManager.js';

let _animating = false;

export function initSummonScreen() {
  _animating = false;
  renderSummon();
  bindSummonEvents();

  // Live state updates
  screenManager.track(eventBus.on('STATE_CHANGED', () => renderSummon()));
  screenManager.track(eventBus.on('SUMMON_COMPLETED', () => renderSummon()));
  screenManager.track(eventBus.on('SUMMON_ERROR', (payload) => {
    const toast = document.getElementById('toast');
    if (!toast) return;
    const msg = payload.reason === 'insufficient_gold'
      ? `Need ${payload.cost} Gold (have ${payload.current})`
      : `Need ${payload.cost} Gems (have ${payload.current})`;
    toast.textContent = msg;
    toast.classList.add('active');
    setTimeout(() => toast.classList.remove('active'), 2000);
  }));
}

function renderSummon() {
  const state = gameState.get();
  const rates = SummonSystem.getPoolSummary();

  ScreenManager.setText('summon-gold', ScreenManager.formatNumber(state.player.totalGold));
  ScreenManager.setText('summon-gems', ScreenManager.formatNumber(state.player.totalGems));
  ScreenManager.setText('summon-pity4', String(state.player.pity4Star));
  ScreenManager.setText('summon-pity5', String(state.player.pity5Star));
  ScreenManager.setText('summon-total', String(state.player.totalSummons));

  // Show available hero counts per rarity
  document.querySelectorAll('.summon-pool-rarity').forEach(el => {
    const r = Number(el.dataset.rarity);
    const count = (rates[r] || []).length;
    el.textContent = `${count} heroes`;
  });
}

function bindSummonEvents() {
  document.querySelector('#screen-summon .top-bar__back')
    ?.addEventListener('click', () => navigation.back());

  document.getElementById('btn-summon-single')?.addEventListener('click', async () => {
    if (_animating) return;
    _animating = true;
    const hero = SummonSystem.singleSummon();
    if (hero) await showSummonResult([hero]);
    _animating = false;
  });

  document.getElementById('btn-summon-multi')?.addEventListener('click', async () => {
    if (_animating) return;
    _animating = true;
    const heroes = SummonSystem.multiSummon();
    if (heroes.length > 0) await showSummonResult(heroes);
    _animating = false;
  });
}

async function showSummonResult(heroes) {
  const container = document.getElementById('summon-result');
  if (!container) return;

  container.innerHTML = '';
  container.classList.remove('hidden');

  // Brief reveal animation per hero
  for (const hero of heroes) {
    const tpl = HeroSystem.getTemplate(hero);
    const card = ScreenManager.create('div', { className: `summon-result-card summon-rarity-${tpl ? tpl.rarity : 1}` });
    card.innerHTML = `
      <div class="summon-result-card__rarity">${'★'.repeat(tpl ? tpl.rarity : 1)}</div>
      <div class="summon-result-card__name">${hero.name}</div>
      <div class="summon-result-card__class">${tpl ? tpl.class : ''}</div>
      <div class="summon-result-card__element" style="color:var(--color-${tpl ? tpl.element : 'light'})">${tpl ? tpl.element : ''}</div>
    `;
    container.appendChild(card);
    // Stagger reveal
    await new Promise(r => setTimeout(r, 150));
  }
}
