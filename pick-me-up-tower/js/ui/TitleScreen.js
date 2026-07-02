/**
 * TitleScreen — game entry point.
 *
 * Shows logo, "Continue" (if save exists) or "New Game", version.
 */
import { navigation } from '../systems/NavigationSystem.js';
import { saveSystem } from '../core/SaveSystem.js';
import { screenManager } from './ScreenManager.js';

export function initTitleScreen() {
  const hasSave = localStorage.getItem('pmu_tower_save') !== null;

  const newGameBtn = document.getElementById('btn-new-game');
  const continueBtn = document.getElementById('btn-continue');
  const modal = document.getElementById('modal-new-game');
  const confirmBtn = document.getElementById('btn-confirm-new-game');
  const cancelBtn = document.getElementById('btn-cancel-new-game');

  let previousFocus = null;
  let keyHandler = null;

  function openModal() {
    if (!modal) return;
    previousFocus = document.activeElement;
    modal.classList.add('active');
    // Focus the confirm button
    if (confirmBtn) confirmBtn.focus();
    // Trap Tab focus inside modal
    const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length > 0) {
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      keyHandler = (e) => {
        if (e.key === 'Escape') { closeModal(); return; }
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener('keydown', keyHandler);
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    // Restore focus to trigger button
    if (previousFocus) previousFocus.focus();
  }

  if (continueBtn) {
    continueBtn.style.display = hasSave ? 'flex' : 'none';
    continueBtn.addEventListener('click', () => navigation.goTo('hub'));
  }

  if (newGameBtn) {
    newGameBtn.addEventListener('click', () => {
      if (hasSave) {
        openModal();
      } else {
        startNewGame();
      }
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      closeModal();
      startNewGame();
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }
}

function startNewGame() {
  saveSystem.deleteSave();
  saveSystem.save();
  navigation.goTo('hub');
}
