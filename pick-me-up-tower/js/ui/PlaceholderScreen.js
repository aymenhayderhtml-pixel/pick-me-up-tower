/**
 * PlaceholderScreen — generic placeholder for screens not yet implemented.
 * Shows screen name and a "Back to Hub" button.
 */
import { navigation } from '../systems/NavigationSystem.js';
import { eventBus } from '../core/EventBus.js';

export function initPlaceholderScreen(screenKey, title) {
  const titleEl = document.querySelector(`#screen-${screenKey} .top-bar__title`);
  if (titleEl) titleEl.textContent = title;

  // Back button
  document.querySelector(`#screen-${screenKey} .top-bar__back`)
    ?.addEventListener('click', () => navigation.back());

  // Click events for placeholder debug actions
  const debugBtn = document.querySelector(`#screen-${screenKey} .js-debug-action`);
  if (debugBtn) {
    debugBtn.addEventListener('click', () => {
      eventBus.emit('DEBUG_ACTION', { screen: screenKey });
    });
  }
}
