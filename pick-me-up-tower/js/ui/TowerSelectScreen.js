/**
 * TowerSelectScreen — floor selection with detail preview.
 *
 * Click a floor → select it, populate the detail panel.
 * Click "Enter Floor" → proceed to PartySelect.
 */
import { gameState } from '../core/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { navigation } from '../systems/NavigationSystem.js';
import { TowerSystem } from '../systems/TowerSystem.js';
import { dataSystem } from '../core/DataSystem.js';
import { screenManager } from './ScreenManager.js';

let _selectedFloorId = null;
let _floors = [];
let _particleTimer = null;

export function initTowerSelectScreen() {
  renderTowerSelect();
  bindTowerEvents();
  spawnParticles();

  screenManager.track(eventBus.on('STATE_CHANGED', () => {
    const state = gameState.get();
    if (state.maxClearedFloor || state.unlockedFloors.length > 1) {
      renderTowerSelect();
    }
  }));

  // Cleanup particles when leaving the screen
  screenManager.track(() => {
    if (_particleTimer) clearInterval(_particleTimer);
    document.querySelectorAll('.particle').forEach(el => el.remove());
    document.getElementById('screen-tower-select')?.classList.remove('focus-mode');
  });
}

/** Format power number for display. */
function formatPower(p) {
  if (p >= 1000) return (p / 1000).toFixed(p >= 10000 ? 0 : 1) + 'K';
  return String(p);
}

/** Determine power difficulty class. */
function powerDifficulty(power) {
  if (power < 400) return { css: 'power-low', label: 'Easy' };
  if (power < 2000) return { css: 'power-mid', label: 'Dangerous' };
  return { css: 'power-high', label: 'Deadly' };
}

function renderTowerSelect() {
  const list = document.getElementById('tower-list');
  const info = document.getElementById('tower-progress-info');
  if (!list) return;

  _floors = TowerSystem.getFloors();
  const state = gameState.get();

  if (info) {
    info.textContent = `Highest: Floor ${state.maxClearedFloor} · Unlocked: ${state.unlockedFloors.length}`;
  }

  list.innerHTML = '';
  const fragment = document.createDocumentFragment();

  for (const [index, floor] of _floors.entries()) {
    const tile = document.createElement('button');
    tile.className = `tower-tile tower-tile--${floor.state}`;
    tile.dataset.floorId = floor.id;
    tile.style.setProperty('--accent', floor.accent || '#ffd700');
    tile.style.animationDelay = (index * 40) + 'ms';
    tile.disabled = !floor.isUnlocked;

    if (floor.isBoss) tile.classList.add('tower-tile--boss');

    tile.innerHTML = `
      <div class="tower-tile__header">
        <span class="tower-tile__number">${floor.type === 'boss' ? '👑' : ''} ${floor.id}</span>
        <span class="tower-tile__status">${floor.state === 'cleared' ? '✓' : floor.state === 'current' ? '▶' : floor.state === 'locked' ? '🔒' : ''}</span>
      </div>
      <div class="tower-tile__name">${floor.name}</div>
      <div class="tower-tile__meta">
        ${floor.isBoss ? '<span class="tower-tile__boss-label">BOSS</span>' : ''}
      </div>
      <span class="tower-tile__power ${powerDifficulty(floor.recommendedPower).css}">⚡${formatPower(floor.recommendedPower)}</span>
      ${floor.isUnlocked ? `<div class="tower-tile__rewards">${floor.rewards ? floor.rewards.gold + 'g' : ''}${floor.rewards && floor.rewards.exp ? ' · ' + floor.rewards.exp + 'xp' : ''}</div>` : ''}
    `;

    tile.addEventListener('click', () => {
      if (floor.isUnlocked) {
        _selectedFloorId = floor.id;
        updateFloorSelectionUI();
        renderFloorDetails(floor);
        document.getElementById('screen-tower-select')?.classList.add('focus-mode');
      }
    });

    fragment.appendChild(tile);
  }

  list.appendChild(fragment);

  // Default select first unlocked floor, or keep current selection if still valid
  const stillValid = _selectedFloorId && _floors.some(f => f.id === _selectedFloorId && f.isUnlocked);
  if (!stillValid) {
    const first = _floors.find(f => f.isUnlocked);
    _selectedFloorId = first ? first.id : null;
  }

  updateFloorSelectionUI();

  const selected = _selectedFloorId ? _floors.find(f => f.id === _selectedFloorId) : null;
  if (selected) {
    renderFloorDetails(selected);
  }

  // Reconfirm pulse on the selected tile
  const selectedTile = document.querySelector(`.tower-tile[data-floor-id="${_selectedFloorId}"]`);
  if (selectedTile) {
    selectedTile.classList.add('reselect');
    setTimeout(() => selectedTile.classList.remove('reselect'), 600);
  }
}

function updateFloorSelectionUI() {
  document.querySelectorAll('.tower-tile').forEach(el => {
    const id = Number(el.dataset.floorId);
    el.classList.toggle('tower-tile--selected', id === _selectedFloorId);
  });

  const btn = document.getElementById('btn-enter-floor');
  if (btn) btn.disabled = _selectedFloorId === null;
}

function renderFloorDetails(floor) {
  const nameEl = document.getElementById('detail-name');
  const badgeEl = document.getElementById('detail-badge');
  const powerEl = document.getElementById('detail-power');
  const goldEl = document.getElementById('detail-gold');
  const xpEl = document.getElementById('detail-xp');
  const gemsEl = document.getElementById('detail-gems');
  const enemiesEl = document.getElementById('detail-enemies');

  if (nameEl) nameEl.textContent = floor.name;
  if (badgeEl) {
    badgeEl.textContent = floor.type === 'boss' ? 'BOSS' : 'Normal';
    badgeEl.className = `detail-badge detail-badge--${floor.type === 'boss' ? 'boss' : 'normal'}`;
  }
  if (powerEl) {
    powerEl.textContent = formatPower(floor.recommendedPower);
    powerEl.style.color = powerDifficulty(floor.recommendedPower).css === 'power-low' ? '#7CFC00' :
                           powerDifficulty(floor.recommendedPower).css === 'power-mid' ? '#FFD700' : '#FF5555';
  }
  if (goldEl) goldEl.textContent = String(floor.rewards?.gold ?? 0);
  if (xpEl) xpEl.textContent = String(floor.rewards?.exp ?? 0);
  if (gemsEl) gemsEl.textContent = String(floor.rewards?.gems ?? 0);

  // Difficulty label
  const diffEl = document.getElementById('detail-difficulty');
  const diff = powerDifficulty(floor.recommendedPower);
  if (diffEl) {
    diffEl.textContent = diff.label;
    diffEl.className = `detail-difficulty ${diff.css}`;
  }

  // Enemy composition
  if (enemiesEl) {
    const rows = [];
    for (const group of (floor.enemies || [])) {
      const tpl = dataSystem.enemyTemplate(group.templateId);
      const name = tpl ? tpl.name : group.templateId;
      rows.push(`<div class="enemy-row"><span class="enemy-row__name">${name}</span><span class="enemy-row__count">×${group.count}</span></div>`);
    }
    if (floor.bossEnemy) {
      const tpl = dataSystem.enemyTemplate(floor.bossEnemy);
      const name = tpl ? tpl.name : floor.bossEnemy;
      rows.push(`<div class="enemy-row enemy-row--boss"><span class="enemy-row__name">👑 ${name}</span><span class="enemy-row__count enemy-row__boss">BOSS</span></div>`);
    }
    enemiesEl.innerHTML = rows.length > 0 ? rows.join('') : '<div class="enemy-row"><span class="enemy-row__name">—</span></div>';
  }

  // Entry animation on the detail header
  const panel = document.querySelector('.tower-detail-panel');
  if (panel) panel.style.setProperty('--accent', floor.accent || '#ffd700');
  const header = document.querySelector('.detail-header');
  if (header) {
    header.style.setProperty('--accent', floor.accent || '#ffd700');
    header.classList.remove('detail-panel-in');
    // Force reflow so the animation re-triggers
    void header.offsetWidth;
    header.classList.add('detail-panel-in');
  }
}

function bindTowerEvents() {
  document.querySelector('#screen-tower-select .top-bar__back')
    ?.addEventListener('click', () => navigation.back());

  document.getElementById('btn-enter-floor')?.addEventListener('click', (e) => {
    if (_selectedFloorId !== null) {
      const btn = e.currentTarget;
      btn.classList.add('entering');
      document.getElementById('screen-tower-select')?.classList.add('exiting');
      setTimeout(() => navigation.goTo('party-select', { floorId: _selectedFloorId }), 180);
    }
  });
}

/** Spawn floating gold particles in the background. */
function spawnParticles() {
  const screen = document.getElementById('screen-tower-select');
  if (!screen) return;

  // Spawn initial batch
  for (let i = 0; i < 12; i++) {
    createParticle(screen);
  }

  // Continuously replace, capped
  _particleTimer = setInterval(() => createParticle(screen), 600);
}

function createParticle(container) {
  const existing = container.querySelectorAll('.particle').length;
  if (existing >= 25) return;

  const p = document.createElement('div');
  p.className = 'particle';
  p.style.left = Math.random() * 100 + '%';
  p.style.bottom = '0';
  p.style.animationDuration = (5 + Math.random() * 5) + 's';
  p.style.animationDelay = '0s';
  p.style.width = (2 + Math.random() * 3) + 'px';
  p.style.height = p.style.width;
  p.style.opacity = 0.2 + Math.random() * 0.5;
  p.style.transform = 'scale(' + (0.6 + Math.random() * 0.8) + ')';
  container.appendChild(p);

  // Remove after animation completes
  setTimeout(() => p.remove(), 10000);
}
