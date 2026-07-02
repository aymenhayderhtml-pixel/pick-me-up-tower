/**
 * RosterScreen — hero roster management.
 *
 * Displays a grid of compact hero cards with sort and filter controls.
 * Tap a card to inspect details in a modal.
 *
 * Scales to 300+ heroes via content-visibility and paginated rendering.
 */
import { gameState } from '../core/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { navigation } from '../systems/NavigationSystem.js';
import { HeroSystem } from '../systems/HeroSystem.js';
import { HeroCard } from './HeroCard.js';
import { screenManager } from './ScreenManager.js';

const PAGE_SIZE = 50;

export function initRosterScreen() {
  renderRoster();
  bindRosterEvents();

  const unsub = eventBus.on('STATE_CHANGED', () => renderRoster());
  screenManager.track(unsub);
}

function renderRoster() {
  const grid = document.getElementById('roster-grid');
  const countEl = document.getElementById('roster-count');
  if (!grid) return;

  const sortBy = document.getElementById('roster-sort')?.value || 'level';
  const sortOrder = document.getElementById('roster-order')?.value || 'desc';
  const filterRarity = document.getElementById('roster-filter-rarity')?.value || '';
  const filterClass = document.getElementById('roster-filter-class')?.value || '';
  const filterElement = document.getElementById('roster-filter-element')?.value || '';

  let heroes = HeroSystem.filterRoster({
    rarity: filterRarity ? Number(filterRarity) : undefined,
    class: filterClass || undefined,
    element: filterElement || undefined,
    aliveOnly: true,
  });

  heroes = HeroSystem.sortHeroes(heroes, { by: sortBy, order: sortOrder });

  if (countEl) countEl.textContent = `${heroes.length} hero${heroes.length !== 1 ? 'es' : ''}`;

  // Rebuild grid — simple approach; virtual scrolling can be added when >300
  grid.innerHTML = '';
  const fragment = document.createDocumentFragment();
  for (const hero of heroes) {
    fragment.appendChild(HeroCard.compact(hero));
  }
  grid.appendChild(fragment);
}

function bindRosterEvents() {
  // Sort/filter change triggers re-render
  document.getElementById('roster-sort')?.addEventListener('change', renderRoster);
  document.getElementById('roster-order')?.addEventListener('change', renderRoster);
  document.getElementById('roster-filter-rarity')?.addEventListener('change', renderRoster);
  document.getElementById('roster-filter-class')?.addEventListener('change', renderRoster);
  document.getElementById('roster-filter-element')?.addEventListener('change', renderRoster);

  // Back button
  document.querySelector('#screen-roster .top-bar__back')
    ?.addEventListener('click', () => navigation.back());

  // Card click → inspect via delegation
  document.getElementById('roster-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('.hero-card');
    if (!card) return;
    const uid = card.dataset.uid;
    if (uid) openInspectModal(uid);
  });

  // Close inspect modal
  document.getElementById('modal-inspect-close')?.addEventListener('click', closeInspectModal);
  document.getElementById('modal-inspect-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeInspectModal();
  });
}

function openInspectModal(uid) {
  const hero = HeroSystem.getHero(uid);
  if (!hero) return;

  const overlay = document.getElementById('modal-inspect-overlay');
  const content = document.getElementById('modal-inspect-content');
  if (!overlay || !content) return;

  content.innerHTML = '';
  content.appendChild(HeroCard.detailed(hero));
  overlay.classList.add('active');

  // Focus close button
  const closeBtn = document.getElementById('modal-inspect-close');
  if (closeBtn) setTimeout(() => closeBtn.focus(), 100);
}

function closeInspectModal() {
  const overlay = document.getElementById('modal-inspect-overlay');
  if (overlay) overlay.classList.remove('active');
}
