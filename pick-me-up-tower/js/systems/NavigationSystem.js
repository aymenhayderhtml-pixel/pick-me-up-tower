/**
 * NavigationSystem — screen router.
 *
 * Manages screen transitions: show/hide screens, history stack,
 * and combat lock prevention.
 */
import { eventBus } from '../core/EventBus.js';

class NavigationSystem {
  constructor() {
    this._screens = new Map();
    this._history = [];
    this._current = null;
    this._combatLocked = false;
    this._transitioning = false;
    this._pendingParams = null;
  }

  /** Register a screen by name. Warns if overwriting an existing registration. */
  register(name, { enter, leave } = {}) {
    if (this._screens.has(name)) {
      console.warn(`[Navigation] Screen "${name}" already registered — overwriting`);
    }
    this._screens.set(name, { enter, leave });
  }

  /**
   * Navigate to a screen by name.
   * Optional params object is retrieved once by the destination screen via getParams().
   * Ignores duplicates and in-flight transitions.
   */
  goTo(name, params) {
    // Guard: transition already in progress
    if (this._transitioning) {
      return;
    }

    // Guard: combat lock
    if (this._combatLocked && name !== 'combat') {
      console.warn('[Navigation] Combat locked — cannot navigate');
      return;
    }

    // Guard: already on this screen
    if (name === this._current) {
      return;
    }

    const screen = this._screens.get(name);
    if (!screen) {
      console.error(`[Navigation] Screen not found: ${name}`);
      return;
    }

    this._pendingParams = params || null;
    this._transitioning = true;

    try {
      // Leave current screen
      if (this._current) {
        const current = this._screens.get(this._current);
        this._hideScreen(this._current);
        if (current?.leave) current.leave();
      }

      // Enter new screen
      this._current = name;
      this._showScreen(name);
      if (screen.enter) screen.enter();

      this._history.push(name);
      eventBus.emit('SCREEN_CHANGED', { from: this._history.length > 1 ? this._history[this._history.length - 2] : null, to: name });
    } finally {
      this._transitioning = false;
    }
  }

  /** Retrieve and clear pending navigation params (called once by destination screen). */
  getParams() {
    const p = this._pendingParams;
    this._pendingParams = null;
    return p;
  }

  /** Go back to the previous screen. */
  back() {
    if (this._history.length < 2) return;
    this._history.pop();
    const prev = this._history[this._history.length - 1];
    this.goTo(prev);
  }

  /** Lock navigation during combat. */
  lockCombat() {
    this._combatLocked = true;
  }

  /** Unlock navigation after combat ends. */
  unlockCombat() {
    this._combatLocked = false;
  }

  get current() { return this._current; }

  _showScreen(name) {
    const el = document.getElementById(`screen-${name}`);
    if (el) {
      el.classList.remove('exit');
      el.classList.add('active');
      // Move focus to the first interactive element in the screen
      const firstFocusable = el.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }
  }

  _hideScreen(name) {
    const el = document.getElementById(`screen-${name}`);
    if (el) {
      el.classList.remove('active');
      el.classList.add('exit');
      setTimeout(() => el.classList.remove('exit'), 300);
    }
  }
}

export const navigation = new NavigationSystem();
