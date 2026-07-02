/**
 * ScreenManager — UI lifecycle coordinator.
 *
 * Manages render/cleanup for screen controllers. Handles event
 * subscription management to prevent memory leaks.
 */
import { eventBus } from '../core/EventBus.js';

class ScreenManager {
  constructor() {
    this._unsubscribers = [];
  }

  /** Initialize a screen: cache DOM refs, bind handlers. */
  init(screenKey, { render, bind } = {}) {
    const el = document.getElementById(`screen-${screenKey}`);
    if (!el) {
      console.warn(`[ScreenManager] No element for screen: ${screenKey}`);
      return;
    }

    if (render) render();
    if (bind) bind();
  }

  /** Track an unsubscribe function for cleanup on leave. */
  track(unsub) {
    this._unsubscribers.push(unsub);
  }

  /** Cleanup all subscriptions (call on screen leave). */
  cleanup() {
    for (const unsub of this._unsubscribers) {
      if (typeof unsub === 'function') unsub();
    }
    this._unsubscribers = [];
  }

  /** Update a DOM element's text content safely. */
  static setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /** Show/hide a DOM element. */
  static toggle(id, show) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !show);
  }

  /** Create a DOM element with attributes. */
  static create(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') el.className = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const child of children) {
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else if (child instanceof Node) el.appendChild(child);
    }
    return el;
  }

  /** Format a number for display (1000 → "1,000"). */
  static formatNumber(n) {
    return n.toLocaleString();
  }
}

export { ScreenManager };
export const screenManager = new ScreenManager();
