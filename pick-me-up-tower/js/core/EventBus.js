/**
 * EventBus — publish/subscribe event system.
 *
 * Systems publish events. UI subscribes to events and re-renders.
 * No system directly calls another system.
 */
const MAX_DEPTH = 100;

class EventBus {
  constructor() {
    this._listeners = new Map();
    this._queue = [];
    this._processing = false;
    this._depth = 0;
  }

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {Function} fn
   * @returns {Function} unsubscribe
   */
  on(event, fn) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, []);
    }
    this._listeners.get(event).push(fn);
    return () => this.off(event, fn);
  }

  /**
   * Unsubscribe from an event.
   */
  off(event, fn) {
    const list = this._listeners.get(event);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx !== -1) list.splice(idx, 1);
  }

  /**
   * Emit an event with payload.
   * Events are queued and processed in order (no race conditions).
   */
  emit(event, payload) {
    this._queue.push({ event, payload });
    this._process();
  }

  _process() {
    if (this._processing) return;
    this._processing = true;
    this._depth = 0;

    while (this._queue.length > 0) {
      // Safety: prevent infinite event loops
      if (this._depth >= MAX_DEPTH) {
        const remaining = this._queue.length;
        this._queue.length = 0;
        this._processing = false;
        this._depth = 0;
        console.error(`[EventBus] Max depth (${MAX_DEPTH}) exceeded — cleared ${remaining} queued events. Possible infinite loop.`);
        this.emit('ERROR_OCCURRED', { type: 'eventbus_overflow', depth: MAX_DEPTH, dropped: remaining });
        return;
      }

      const { event, payload } = this._queue.shift();
      const list = this._listeners.get(event);
      if (list) {
        for (const fn of list) {
          try {
            fn(payload);
          } catch (err) {
            console.error(`[EventBus] Error in handler for "${event}":`, err);
            this.emit('ERROR_OCCURRED', { event, error: err.message });
          }
        }
      }
      this._depth++;
    }

    this._processing = false;
    this._depth = 0;
  }

  /** Remove all listeners (for cleanup / testing). */
  clear() {
    this._listeners.clear();
    this._queue = [];
    this._processing = false;
  }
}

// Singleton
export const eventBus = new EventBus();
