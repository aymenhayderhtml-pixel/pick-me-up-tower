/**
 * GameState — single source of truth.
 *
 * All mutable player data lives here. Systems read state through get(),
 * and write through set() with immutable updates. No system mutates state
 * directly — they always produce a new state object.
 */
import { eventBus } from './EventBus.js';

class GameState {
  constructor() {
    this._state = this._defaultState();
    this._listeners = new Map();
  }

  /** Factory for the default (empty) player state. */
  _defaultState() {
    return {
      player: {
        currentMaxFloor: 1,
        highestClearedFloor: 0,
        totalGold: 300,
        totalGems: 50,
        totalSummons: 0,
        totalHeroesLost: 0,
        totalFloorsAttempted: 0,
        playTime: 0,
        pity4Star: 0,        // Summons since last 4★+ (resets on pull ≥4★)
        pity5Star: 0,        // Summons since last 5★ (resets on 5★ pull)
      },
      roster: [],
      currentParty: [],    // Array of hero UIDs
      currentFloor: 1,
      maxClearedFloor: 0,
      combatState: null,
      memorial: [],
      unlockedFloors: [1],
      settings: {
        animationSpeed: 2,
        showDamageNumbers: true,
      },
      lastSave: 0,
    };
  }

  /** Get a deep-frozen copy of the entire state (immutable read). */
  get() {
    return this._deepFreeze(this._deepClone(this._state));
  }

  /** Get a mutable clone for producers (use inside set()). */
  getMutable() {
    return this._deepClone(this._state);
  }

  /**
   * Replace state with a new object (immutable update).
   * Triggers event bus and per-key listeners.
   */
  set(newState) {
    const prev = this._state;
    const changed = this._getChangedKeys(prev, newState);

    this._state = this._deepClone(newState);
    this._state.lastSave = Date.now();

    // Notify per-key listeners
    for (const key of changed) {
      const listeners = this._listeners.get(key);
      if (listeners) {
        for (const fn of listeners) {
          try {
            fn(this._state[key], prev[key]);
          } catch (err) {
            console.error(`[GameState] Listener error for "${key}":`, err);
          }
        }
      }
    }

    // Emit general state change event
    eventBus.emit('STATE_CHANGED', { changed, state: this.get() });
  }

  /** Reset state to defaults (new game). */
  reset() {
    this.set(this._defaultState());
  }

  /** Subscribe to changes on a specific key. */
  on(key, fn) {
    if (!this._listeners.has(key)) {
      this._listeners.set(key, []);
    }
    this._listeners.get(key).push(fn);
    return () => {
      const list = this._listeners.get(key);
      if (list) {
        const idx = list.indexOf(fn);
        if (idx !== -1) list.splice(idx, 1);
      }
    };
  }

  /** Initialize state from a saved object (used by SaveSystem on load). */
  hydrate(savedState) {
    const merged = { ...this._defaultState(), ...savedState };
    // Ensure nested objects exist
    merged.player = { ...this._defaultState().player, ...savedState?.player };
    merged.settings = { ...this._defaultState().settings, ...savedState?.settings };
    this._state = this._deepClone(merged);
  }

  // ── Private helpers ──

  _deepClone(obj) {
    if (typeof structuredClone === 'function') {
      return structuredClone(obj);
    }
    return JSON.parse(JSON.stringify(obj));
  }

  _deepFreeze(obj) {
    Object.freeze(obj);
    Object.keys(obj).forEach(key => {
      if (obj[key] !== null && (typeof obj[key] === 'object' || typeof obj[key] === 'function')) {
        this._deepFreeze(obj[key]);
      }
    });
    return obj;
  }

  _getChangedKeys(prev, next) {
    const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
    const changed = [];
    for (const key of keys) {
      if (JSON.stringify(prev[key]) !== JSON.stringify(next[key])) {
        changed.push(key);
      }
    }
    return changed;
  }
}

export const gameState = new GameState();
