/**
 * CombatRenderer — visual layer for combat.
 *
 * Subscribes to CombatEngine events and updates the DOM.
 * Never computes game logic. Uses CSS transitions for animations.
 * Object pools avoid allocations during active combat.
 */
import { eventBus } from '../core/EventBus.js';

const POOL_SIZE = 12;

class ObjectPool {
  constructor(createFn, resetFn) {
    this._pool = [];
    this._active = [];
    this._create = createFn;
    this._reset = resetFn;
  }

  acquire() {
    let el = this._pool.pop();
    if (!el) el = this._create();
    this._reset(el);
    el.classList.remove('pooled');
    this._active.push(el);
    return el;
  }

  release(el) {
    const idx = this._active.indexOf(el);
    if (idx !== -1) this._active.splice(idx, 1);
    el.classList.add('pooled');
    el.style.display = 'none';
    el.textContent = '';
    if (this._pool.length < POOL_SIZE) this._pool.push(el);
  }

  releaseAll() {
    for (const el of this._active) this.release(el);
  }
}

export class CombatRenderer {
  constructor() {
    this._container = document.getElementById('combat-battlefield');
    this._heroArea = document.getElementById('combat-heroes');
    this._enemyArea = document.getElementById('combat-enemies');
    this._initQueue = document.getElementById('combat-initiative');
    this._heroPortraits = new Map();
    this._enemyPortraits = new Map();
    this._hpValues = new Map();   // id → { current, max }

    // Object pools
    this._dmgPool = new ObjectPool(
      () => {
        const el = document.createElement('div');
        el.className = 'combat-dmg-num pooled';
        this._container?.appendChild(el);
        return el;
      },
      (el) => {
        el.style.display = '';
        el.className = 'combat-dmg-num';
      }
    );

    this._effectPool = new ObjectPool(
      () => {
        const el = document.createElement('div');
        el.className = 'combat-effect pooled';
        this._container?.appendChild(el);
        return el;
      },
      (el) => {
        el.style.display = '';
        el.className = 'combat-effect';
      }
    );
  }

  /** Subscribe to engine events. Call once per battle. */
  bind() {
    this._unsubs = [
      eventBus.on('COMBAT_STARTED', (p) => this._onStart(p)),
      eventBus.on('COMBAT_ACTION', (p) => this._onAction(p)),
      eventBus.on('COMBAT_DAMAGE', (p) => this._onDamage(p)),
      eventBus.on('COMBAT_HEAL', (p) => this._onHeal(p)),
      eventBus.on('COMBAT_COMBATANT_DIED', (p) => this._onDeath(p)),
      eventBus.on('COMBAT_DOT_TICK', (p) => this._onDotTick(p)),
      eventBus.on('COMBAT_MASTER_SKILL_USED', (p) => this._onMasterSkill(p)),
      eventBus.on('COMBAT_RESULTS', (p) => this._onResults(p)),
      eventBus.on('COMBAT_RETREATED', () => this._onRetreat()),
    ];
  }

  unbind() {
    for (const unsub of (this._unsubs || [])) unsub();
    this._unsubs = [];
    this._dmgPool.releaseAll();
    this._effectPool.releaseAll();
  }

  // ── Event Handlers ──

  _onStart(payload) {
    if (!this._heroArea || !this._enemyArea) return;

    this._heroArea.innerHTML = '';
    this._enemyArea.innerHTML = '';
    this._heroPortraits.clear();
    this._enemyPortraits.clear();
    this._hpValues.clear();

    for (const h of payload.heroes) {
      this._hpValues.set(h.id, { current: h.currentHp, max: h.maxHp });
      const el = this._createPortrait(h, 'hero');
      this._heroArea.appendChild(el);
      this._heroPortraits.set(h.id, el);
    }
    for (const e of payload.enemies) {
      this._hpValues.set(e.id, { current: e.currentHp, max: e.maxHp });
      const el = this._createPortrait(e, 'enemy');
      this._enemyArea.appendChild(el);
      this._enemyPortraits.set(e.id, el);
    }
  }

  _onAction(payload) {
    // Highlight the acting combatant
    this._clearHighlights();
    const el = this._portraitEl(payload.actorId);
    if (el) el.classList.add('combatant--acting');

    // Update initiative queue
    this._updateInitiative();

    // Flash the actor's name
    const nameEl = el?.querySelector('.combatant__name');
    if (nameEl) {
      nameEl.textContent = payload.skillId ? '⚡' : '';
      setTimeout(() => { if (nameEl) nameEl.textContent = ''; }, 600);
    }
  }

  _onDamage(payload) {
    const hp = this._hpValues.get(payload.targetId);
    if (hp) hp.current = Math.max(0, hp.current - payload.damage);
    this._showDamageNumber(payload.targetId, payload.damage, payload.isCrit ? 'crit' : 'damage');
    this._applyHpBar(payload.targetId);
    this._flashElement(payload.targetId, 'combatant--hit');
    if (payload.isCrit) this._flashElement(payload.targetId, 'combatant--crit');
  }

  _onHeal(payload) {
    const hp = this._hpValues.get(payload.targetId);
    if (hp) hp.current = Math.min(hp.max, hp.current + payload.value);
    this._showDamageNumber(payload.targetId, payload.value, 'heal');
    this._applyHpBar(payload.targetId);
    this._flashElement(payload.targetId, 'combatant--healed');
  }

  _onDeath(payload) {
    const hp = this._hpValues.get(payload.id);
    if (hp) hp.current = 0;
    this._applyHpBar(payload.id);
    const el = this._portraitEl(payload.id);
    if (el) {
      el.classList.add('combatant--dead');
      setTimeout(() => el.style.opacity = '0', 800);
    }
  }

  _onDotTick(payload) {
    const hp = this._hpValues.get(payload.targetId);
    if (hp) hp.current = Math.max(0, hp.current - payload.damage);
    this._showDamageNumber(payload.targetId, payload.damage, 'dot');
    this._applyHpBar(payload.targetId);
  }

  _onMasterSkill(payload) {
    if (!payload.remaining) return;
    const counts = payload.remaining;
    for (const [skill, count] of Object.entries(counts)) {
      const btn = document.querySelector(`#combat-master-skills [data-ms="${skill}"]`);
      if (btn) {
        const countEl = btn.querySelector('.ms-count');
        if (countEl) countEl.textContent = String(count);
      }
    }
  }

  _onResults(payload) {
    for (const h of payload.survivors) {
      this._applyHpBar(h.heroUid);
    }
    for (const f of payload.fallen) {
      this._applyHpBar(f.heroUid);
      const el = this._portraitEl(f.heroUid);
      if (el) el.classList.add('combatant--dead');
    }
  }

  _onRetreat() {
    // Visual feedback for retreat — handled by screen transition
  }

  // ── DOM Helpers ──

  _createPortrait(combatant, type) {
    const el = document.createElement('div');
    el.className = `combatant combatant--${type}`;
    el.dataset.id = combatant.id;
    el.style.setProperty('--element-color', `var(--color-${combatant.element || 'light'})`);

    el.innerHTML = `
      <div class="combatant__portrait" style="background:var(--element-color)">
        <span class="combatant__icon">${combatant.isBoss ? '👑' : combatant.isHero ? '⚔️' : '👹'}</span>
      </div>
      <div class="combatant__info">
        <div class="combatant__name">${combatant.name}</div>
        <div class="combatant__hp-container">
          <div class="combatant__hp-bg">
            <div class="combatant__hp-fill" id="hp-${combatant.id}" style="width:100%"></div>
          </div>
          <span class="combatant__hp-text" id="hp-text-${combatant.id}">${combatant.currentHp}/${combatant.maxHp}</span>
        </div>
      </div>
    `;

    if (combatant.role) {
      el.dataset.role = combatant.role;
    }

    return el;
  }

  _portraitEl(id) {
    return this._heroPortraits.get(id) || this._enemyPortraits.get(id);
  }

  _applyHpBar(id) {
    const el = this._portraitEl(id);
    const hp = this._hpValues.get(id);
    if (!el || !hp) return;

    const fill = el.querySelector('.combatant__hp-fill');
    const text = el.querySelector('.combatant__hp-text');
    const pct = hp.max > 0 ? (hp.current / hp.max * 100) : 0;

    if (fill) fill.style.width = `${Math.max(0, pct)}%`;
    if (text) text.textContent = `${Math.max(0, hp.current)}/${hp.max}`;
  }

  _updateInitiative() {
    // Simplified: just shows a visual pulse on the active combatant
    // Full initiative queue visualization can be added in polish.
  }

  _showDamageNumber(targetId, value, type) {
    const el = this._portraitEl(targetId);
    if (!el) return;

    const dmgEl = this._dmgPool.acquire();
    dmgEl.textContent = type === 'heal' ? `+${value}` : `-${value}`;
    dmgEl.className = `combat-dmg-num combat-dmg-num--${type}`;

    // Position above the target
    const rect = el.getBoundingClientRect();
    const containerRect = this._container?.getBoundingClientRect();
    if (containerRect) {
      dmgEl.style.left = `${rect.left - containerRect.left + rect.width / 2}px`;
      dmgEl.style.top = `${rect.top - containerRect.top}px`;
    }

    // Auto-release after animation
    setTimeout(() => this._dmgPool.release(dmgEl), 800);
  }

  _flashElement(id, className) {
    const el = this._portraitEl(id);
    if (!el) return;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), 400);
  }

  _clearHighlights() {
    document.querySelectorAll('.combatant--acting').forEach(el => el.classList.remove('combatant--acting'));
  }
}
