/**
 * Entry point — boot sequence.
 *
 * 1. Show loading screen
 * 2. Load CSS (already loaded via <link>)
 * 3. Fetch all JSON configs via DataSystem
 * 4. Check for existing save, hydrate GameState
 * 5. Register all screens with NavigationSystem
 * 6. Initialize screen controllers
 * 7. Show Title screen
 * 8. Hide loading screen
 */
import { dataSystem } from './core/DataSystem.js';
import { saveSystem } from './core/SaveSystem.js';
import { gameState } from './core/GameState.js';
import { eventBus } from './core/EventBus.js';
import { navigation } from './systems/NavigationSystem.js';
import { screenManager } from './ui/ScreenManager.js';
import { initTitleScreen } from './ui/TitleScreen.js';
import { initHubScreen } from './ui/HubScreen.js';
import { initRosterScreen } from './ui/RosterScreen.js';
import { initSummonScreen } from './ui/SummonScreen.js';
import { initCombatScreen } from './ui/CombatScreen.js';
import { initTowerSelectScreen } from './ui/TowerSelectScreen.js';
import { initPartySelectScreen, resetPartySelect } from './ui/PartySelectScreen.js';
import { initVictoryScreen } from './ui/VictoryScreen.js';
import { initDefeatScreen } from './ui/DefeatScreen.js';
import { initPlaceholderScreen } from './ui/PlaceholderScreen.js';

async function boot() {
  // ── Step 1: Load static data ──
  updateLoading(15, 'Loading game data...');
  await dataSystem.init();

  // ── Step 2: Try loading save ──
  updateLoading(40, 'Loading save data...');
  const saveLoaded = saveSystem.load();

  // ── Step 3: Register screens ──
  updateLoading(60, 'Initializing screens...');

  navigation.register('title', {
    enter: () => screenManager.init('title', {
      render: () => {},
      bind: initTitleScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('hub', {
    enter: () => screenManager.init('hub', {
      render: () => {},
      bind: initHubScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('tower-select', {
    enter: () => screenManager.init('tower-select', {
      bind: initTowerSelectScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('party-select', {
    enter: () => screenManager.init('party-select', {
      bind: initPartySelectScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('roster', {
    enter: () => screenManager.init('roster', {
      bind: initRosterScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('summon', {
    enter: () => screenManager.init('summon', {
      bind: initSummonScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('combat', {
    enter: () => screenManager.init('combat', {
      bind: initCombatScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('victory', {
    enter: () => screenManager.init('victory', {
      bind: initVictoryScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('defeat', {
    enter: () => screenManager.init('defeat', {
      bind: initDefeatScreen,
    }),
    leave: () => screenManager.cleanup(),
  });

  navigation.register('settings', {
    enter: () => screenManager.init('settings', {
      bind: () => initPlaceholderScreen('settings', 'Settings'),
    }),
    leave: () => screenManager.cleanup(),
  });

  // ── Step 4: Auto-save triggers ──
  updateLoading(80, 'Finalizing...');

  // Debounced save on any state change
  eventBus.on('STATE_CHANGED', () => saveSystem.scheduleSave(2000));

  // Save on visibility change (tab switch)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveSystem.save();
  });

  // Save on before unload
  window.addEventListener('beforeunload', () => saveSystem.save());

  // Session backup every 30s
  setInterval(() => saveSystem.save(), 30000);

  // ── Step 5: Show title screen ──
  navigation.goTo('title');

  // ── Step 6: Hide loading screen ──
  updateLoading(100, 'Ready!');
  setTimeout(() => {
    const loading = document.getElementById('loading-screen');
    if (loading) loading.classList.add('hidden');
  }, 500);
}

function updateLoading(percent, text) {
  const fill = document.getElementById('loading-fill');
  const label = document.getElementById('loading-text');
  if (fill) fill.style.width = `${percent}%`;
  if (label) label.textContent = text;
}

// Go
boot().catch(err => {
  console.error('[Main] Boot failed:', err);
  const label = document.getElementById('loading-text');
  if (label) label.textContent = 'Failed to load. Please refresh.';
});
