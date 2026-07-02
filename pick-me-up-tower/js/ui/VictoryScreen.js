/**
 * VictoryScreen — displays floor clear results.
 *
 * Shows rewards (gold, gems, XP), surviving heroes, level-ups,
 * and offers Next Floor or Return to Hub.
 *
 * Receives all data through navigation params — never reads GameState
 * for display values (screen is a pure presentation layer).
 */
import { navigation } from '../systems/NavigationSystem.js';
import { ScreenManager } from './ScreenManager.js';
import { resetPartySelect } from './PartySelectScreen.js';

export function initVictoryScreen() {
  const params = navigation.getParams();
  if (!params) { navigation.goTo('hub'); return; }

  renderVictory(params);
  bindVictoryEvents(params);
}

function renderVictory(p) {
  ScreenManager.setText('victory-floor', `Floor ${p.floorId} Cleared!`);
  ScreenManager.setText('victory-reward-gold', `+${p.gold}`);
  ScreenManager.setText('victory-reward-gems', p.gems > 0 ? `+${p.gems}` : '—');
  ScreenManager.setText('victory-reward-exp', `+${p.exp} per hero`);
  ScreenManager.setText('victory-first-clear', p.isFirstClear ? 'First Clear Bonus! (2×)' : 'Replay (0.5×)');

  const firstClearEl = document.getElementById('victory-first-clear');
  if (firstClearEl) {
    firstClearEl.style.color = p.isFirstClear ? 'var(--color-gold)' : 'var(--color-text-muted)';
  }

  // Survivors
  const list = document.getElementById('victory-survivors');
  if (list) {
    list.innerHTML = '';
    for (const s of p.survivors) {
      const el = ScreenManager.create('div', { className: 'victory-hero' });
      const hasLevelUp = p.levelUps && p.levelUps.find(lu => lu.uid === s.uid);
      el.innerHTML = `
        <div class="victory-hero__name">${s.name}</div>
        <div class="victory-hero__detail">
          ${hasLevelUp
            ? `<span class="victory-hero__levelup">Level Up! ${hasLevelUp.from} → ${hasLevelUp.to}</span>`
            : 'Survived'
          }
        </div>
      `;
      list.appendChild(el);
    }
  }

  // Next floor button: hide if at max (30)
  const nextBtn = document.getElementById('btn-next-floor');
  if (nextBtn) {
    nextBtn.style.display = p.floorId >= 30 ? 'none' : '';
  }
}

function bindVictoryEvents(p) {
  const backToHub = () => { resetPartySelect(); navigation.goTo('hub'); };

  document.getElementById('btn-victory-hub')?.addEventListener('click', backToHub);
  document.getElementById('btn-next-floor')?.addEventListener('click', () => {
    resetPartySelect();
    navigation.goTo('tower-select');
  });
}
