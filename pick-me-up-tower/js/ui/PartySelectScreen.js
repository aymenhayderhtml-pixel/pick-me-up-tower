/**
 * PartySelectScreen — party formation before combat.
 *
 * Displays floor info, 5 role-labeled slots, and a hero roster.
 * Tap slot → tap hero to assign. Power comparison against floor.
 *
 * Receives floorId via navigation params. Passes party + floorId
 * to combat screen via navigation params on enter combat.
 */
import { gameState } from '../core/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { navigation } from '../systems/NavigationSystem.js';
import { HeroSystem } from '../systems/HeroSystem.js';
import { PartySystem } from '../systems/PartySystem.js';
import { TowerSystem } from '../systems/TowerSystem.js';
import { dataSystem } from '../core/DataSystem.js';
import { screenManager } from './ScreenManager.js';

let _floorId = null;
let _floorConfig = null;
let _selectedSlot = 0;
let _party = [null, null, null, null, null];
let _dirty = true;

export function initPartySelectScreen() {
  // Read floorId from navigation params (set by TowerSelectScreen)
  if (_dirty) {
    const params = navigation.getParams();
    _floorId = params ? params.floorId : null;
    _floorConfig = _floorId ? dataSystem.floorConfig(_floorId) : null;
  }

  if (!_floorConfig) {
    navigation.goTo('tower-select');
    return;
  }

  // Load existing party from GameState
  if (_dirty) {
    const state = gameState.get();
    const current = state.currentParty;
    _party = [null, null, null, null, null];
    for (let i = 0; i < Math.min(current.length, 5); i++) {
      _party[i] = current[i];
    }
    _dirty = false;
  }

  renderPartySelect();
  bindPartyEvents();

  screenManager.track(eventBus.on('STATE_CHANGED', () => {
    renderPartySelect();
  }));
}

function renderPartySelect() {
  const floorName = document.getElementById('party-floor-name');
  const floorPower = document.getElementById('party-floor-power');
  const floorInfo = document.getElementById('party-floor-info');
  const slotsContainer = document.getElementById('party-slots');
  const roster = document.getElementById('party-roster');
  const enterBtn = document.getElementById('btn-enter-combat');
  const powerDisplay = document.getElementById('party-power-compare');

  if (!floorName || !slotsContainer) return;

  // Floor info
  floorName.textContent = _floorConfig.name;
  if (floorPower) floorPower.textContent = `Recommended: ${_floorConfig.recommendedPower}`;
  if (floorInfo) floorInfo.textContent = _floorConfig.type === 'boss' ? '👑 Boss Floor' : 'Normal Floor';

  // Party slots
  slotsContainer.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const slot = PartySystem.SLOTS[i];
    const uid = _party[i];
    const hero = uid ? HeroSystem.getHero(uid) : null;
    const isSelected = i === _selectedSlot;

    const el = document.createElement('button');
    el.className = `party-slot${isSelected ? ' party-slot--selected' : ''}`;
    el.dataset.slot = i;

    if (hero) {
      const tpl = HeroSystem.getTemplate(hero);
      el.innerHTML = `
        <div class="party-slot__role">${slot.role}</div>
        <div class="party-slot__avatar" style="background:var(--color-${tpl ? tpl.element : 'light'})">${tpl ? tpl.class[0] : '?'}</div>
        <div class="party-slot__name">${hero.name}</div>
        <div class="party-slot__level">Lv.${hero.level}</div>
        <button class="party-slot__remove" data-remove="${i}" aria-label="Remove hero">&times;</button>
      `;
    } else {
      el.innerHTML = `
        <div class="party-slot__role">${slot.role}</div>
        <div class="party-slot__empty">+</div>
        <div class="party-slot__name">Empty</div>
      `;
    }

    slotsContainer.appendChild(el);
  }

  // Hero roster
  const heroes = HeroSystem.getAliveHeroes();
  const state = gameState.get();

  roster.innerHTML = '';
  for (const hero of heroes) {
    const tpl = HeroSystem.getTemplate(hero);
    const inParty = _party.includes(hero.uid);
    const card = document.createElement('button');
    card.className = `party-hero${inParty ? ' party-hero--inactive' : ''}`;
    card.dataset.uid = hero.uid;
    card.disabled = inParty;
    card.innerHTML = `
      <div class="party-hero__avatar" style="background:var(--color-${tpl ? tpl.element : 'light'})">${tpl ? tpl.class[0] : '?'}</div>
      <div class="party-hero__info">
        <div class="party-hero__name">${hero.name}</div>
        <div class="party-hero__detail">Lv.${hero.level} ${tpl ? tpl.class : ''}</div>
      </div>
      ${inParty ? '<span class="party-hero__check">✓</span>' : ''}
    `;

    card.addEventListener('click', () => {
      const result = PartySystem.canAdd(_party.filter(Boolean), hero.uid);
      if (result.allowed) {
        _party[_selectedSlot] = hero.uid;
        renderPartySelect();
      }
    });

    roster.appendChild(card);
  }

  // Power comparison
  const partyPower = PartySystem.calculatePower(_party.filter(Boolean));
  if (powerDisplay) {
    const pct = _floorConfig.recommendedPower > 0 ? Math.round(partyPower / _floorConfig.recommendedPower * 100) : 0;
    powerDisplay.innerHTML = `
      <span>Party Power: ${partyPower}</span>
      <span class="party-power-bar-bg"><span class="party-power-bar-fill" style="width:${Math.min(200, pct)}%"></span></span>
      <span style="color:${pct >= 100 ? 'var(--color-success)' : pct >= 80 ? 'var(--color-warning)' : 'var(--color-danger)'}">${pct}%</span>
    `;
  }

  // Enter combat button
  const validParty = _party.filter(Boolean);
  const validation = PartySystem.validate(validParty);
  if (enterBtn) {
    enterBtn.disabled = !validation.valid;
    enterBtn.textContent = validation.valid ? 'Enter Combat' : `Need ${PartySystem.MIN_SIZE} hero`;
  }
}

function bindPartyEvents() {
  document.querySelector('#screen-party-select .top-bar__back')
    ?.addEventListener('click', () => { _dirty = true; navigation.back(); });

  document.getElementById('party-slots')?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      const idx = parseInt(removeBtn.dataset.remove);
      _party[idx] = null;
      renderPartySelect();
      return;
    }
    const slot = e.target.closest('.party-slot');
    if (slot) {
      _selectedSlot = parseInt(slot.dataset.slot);
      renderPartySelect();
    }
  });

  // Enter combat — pass party + floorId through navigation params
  document.getElementById('btn-enter-combat')?.addEventListener('click', enterCombat);

  // Keyboard support: Enter key triggers combat
  document.addEventListener('keydown', handleKeydown);
  screenManager.track(() => document.removeEventListener('keydown', handleKeydown));
}

function enterCombat() {
  const party = _party.filter(Boolean);
  const validation = PartySystem.validate(party);
  if (!validation.valid) return;

  PartySystem.setParty(party);
  _dirty = true;
  navigation.goTo('combat', { partyUids: party, floorId: _floorId });
}

function handleKeydown(e) {
  if (e.key === 'Enter') {
    const btn = document.getElementById('btn-enter-combat');
    if (btn && !btn.disabled) {
      e.preventDefault();
      enterCombat();
    }
  }
}

/** Reset the party select state (called when returning from combat). */
export function resetPartySelect() {
  _dirty = true;
  _party = [null, null, null, null, null];
  _selectedSlot = 0;
}
