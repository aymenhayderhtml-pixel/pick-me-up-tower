/**
 * DefeatScreen — displays combat defeat with permadeath confirmation.
 *
 * Shows fallen heroes, survivors, and a mandatory "I understand" checkbox
 * before allowing the player to continue. The screen presents data only —
 * HeroSystem.killHero() has already been called by CombatScreen before
 * navigation to this screen.
 *
 * Compliance: Plan §10.7 Permadeath Flow — checkbox + confirm required.
 */
import { navigation } from '../systems/NavigationSystem.js';
import { ScreenManager } from './ScreenManager.js';
import { resetPartySelect } from './PartySelectScreen.js';

export function initDefeatScreen() {
  const params = navigation.getParams();
  if (!params) { navigation.goTo('hub'); return; }

  renderDefeat(params);
  bindDefeatEvents(params);
}

function renderDefeat(p) {
  ScreenManager.setText('defeat-floor', `Floor ${p.floorId}`);

  // Fallen heroes
  const fallenList = document.getElementById('defeat-fallen');
  if (fallenList) {
    fallenList.innerHTML = '';
    for (const f of p.fallen) {
      const el = ScreenManager.create('div', { className: 'defeat-hero defeat-hero--fallen' });
      el.innerHTML = `
        <div class="defeat-hero__icon">&#9760;</div>
        <div class="defeat-hero__info">
          <div class="defeat-hero__name">${f.name}</div>
          <div class="defeat-hero__detail">Lv.${f.level} · Lost Forever</div>
        </div>
      `;
      fallenList.appendChild(el);
    }
  }

  // Survivors (if any)
  const survivorList = document.getElementById('defeat-survivors');
  if (survivorList) {
    survivorList.innerHTML = '';
    if (p.survivors.length > 0) {
      for (const s of p.survivors) {
        const el = ScreenManager.create('div', { className: 'defeat-hero defeat-hero--alive' });
        el.innerHTML = `
          <div class="defeat-hero__icon">&#9989;</div>
          <div class="defeat-hero__info">
            <div class="defeat-hero__name">${s.name}</div>
            <div class="defeat-hero__detail">Survived</div>
          </div>
        `;
        survivorList.appendChild(el);
      }
    } else {
      survivorList.innerHTML = '<div class="defeat-hero__empty">All heroes lost. Summon new allies to continue.</div>';
    }
  }

  // Total wipe warning
  const wipeEl = document.getElementById('defeat-wipe-warning');
  if (wipeEl) {
    wipeEl.style.display = p.isTotalWipe ? '' : 'none';
  }

  // Reset checkbox + button
  const checkbox = document.getElementById('defeat-checkbox');
  const btn = document.getElementById('btn-defeat-continue');
  if (checkbox) checkbox.checked = false;
  if (btn) btn.disabled = true;
}

function bindDefeatEvents(p) {
  const checkbox = document.getElementById('defeat-checkbox');
  const btn = document.getElementById('btn-defeat-continue');

  if (checkbox && btn) {
    checkbox.addEventListener('change', () => {
      btn.disabled = !checkbox.checked;
    });
  }

  btn?.addEventListener('click', () => {
    resetPartySelect();
    navigation.goTo('hub');
  });
}
