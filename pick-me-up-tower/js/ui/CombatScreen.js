/**
 * CombatScreen — combat screen controller.
 *
 * Builds the combat DOM once on first init. Creates CombatEngine
 * and CombatRenderer per battle. Binds speed toggle, pause, and
 * Master Skill buttons.
 *
 * Receives battle context (partyUids, floorId) via navigation params
 * from PartySelectScreen.
 */
import { gameState } from '../core/GameState.js';
import { eventBus } from '../core/EventBus.js';
import { navigation } from '../systems/NavigationSystem.js';
import { HeroSystem } from '../systems/HeroSystem.js';
import { TowerSystem } from '../systems/TowerSystem.js';
import { RewardSystem } from '../systems/RewardSystem.js';
import { dataSystem } from '../core/DataSystem.js';
import { saveSystem } from '../core/SaveSystem.js';
import { CombatEngine } from '../systems/CombatEngine.js';
import { CombatRenderer } from './CombatRenderer.js';
import { screenManager } from './ScreenManager.js';

let _engine = null;
let _renderer = null;

export function initCombatScreen() {
  const backBtn = document.querySelector('#screen-combat .top-bar__back');
  if (backBtn) backBtn.style.display = 'none';

  // Bind controls
  document.getElementById('combat-speed')?.addEventListener('click', cycleSpeed);
  document.getElementById('combat-pause')?.addEventListener('click', togglePause);
  document.getElementById('ms-heal')?.addEventListener('click', () => _engine?.useMasterSkill('heal'));
  document.getElementById('ms-buff')?.addEventListener('click', () => _engine?.useMasterSkill('buff'));
  document.getElementById('ms-retreat')?.addEventListener('click', () => _engine?.useMasterSkill('retreat'));

  // Read battle params from navigation (set by PartySelectScreen)
  const params = navigation.getParams();
  if (params && params.partyUids && params.floorId) {
    const floorConfig = dataSystem.floorConfig(params.floorId);
    const heroes = params.partyUids.map(uid => HeroSystem.getHero(uid)).filter(Boolean);
    const enemies = TowerSystem.loadEnemies(params.floorId);
    startBattle(heroes, enemies, floorConfig);
  }
}

function startBattle(heroes, enemies, floorConfig) {
  if (!heroes.length || !enemies.length || !floorConfig) return;

  // Clean up previous battle
  if (_renderer) _renderer.unbind();
  if (_engine) {
    _engine.setPaused(false);
    _engine.setSpeed(1);
  }

  // Update GameState: combat started
  const state = gameState.getMutable();
  state.combatState = { floorId: floorConfig.id, status: 'active' };
  state.player.totalFloorsAttempted++;
  gameState.set(state);

  // Create engine + renderer
  _engine = new CombatEngine();
  _renderer = new CombatRenderer();
  _renderer.bind();

  // Listen for results
  const resultsUnsub = eventBus.on('COMBAT_RESULTS', (results) => {
    _renderer.unbind();
    handleCombatResults(results, floorConfig);
  });
  screenManager.track(resultsUnsub);

  // Go
  _engine.startBattle(heroes, enemies, floorConfig.clearConditions);

  // Update speed display
  updateSpeedDisplay(1);
  updateMasterSkillDisplay();
}

function handleCombatResults(results, floorConfig) {
  const state = gameState.getMutable();

  if (results.status === 'victory') {
    const survivorUids = results.survivors.map(s => s.heroUid);
    const rewardResult = RewardSystem.calculate(state.maxClearedFloor, floorConfig, survivorUids, state.roster);
    const levelUps = RewardSystem.apply(state, rewardResult, floorConfig.id);

    state.combatState = null;
    gameState.set(state);
    saveSystem.save();

    navigation.goTo('victory', {
      floorId: floorConfig.id,
      gold: rewardResult.gold,
      gems: rewardResult.gems,
      exp: rewardResult.exp,
      isFirstClear: rewardResult.isFirstClear,
      survivors: results.survivors.map(s => ({
        uid: s.heroUid,
        name: s.name,
        currentHp: s.currentHp,
        maxHp: s.maxHp,
      })),
      levelUps,
    });

  } else if (results.status === 'defeat') {
    const duration = results.duration || 0;
    for (const fallen of results.fallen) {
      if (fallen.heroUid) {
        HeroSystem.killHero(fallen.heroUid, floorConfig.id, 'Defeated in combat', duration);
      }
    }
    state.combatState = null;
    gameState.set(state);
    saveSystem.save();

    navigation.goTo('defeat', {
      floorId: floorConfig.id,
      fallen: results.fallen.map(f => ({
        uid: f.heroUid,
        name: f.name,
        level: f.level || 0,
      })),
      survivors: results.survivors.map(s => ({
        uid: s.heroUid,
        name: s.name,
        currentHp: s.currentHp,
        maxHp: s.maxHp,
      })),
      isTotalWipe: RewardSystem.isTotalWipe(state.roster),
    });

  } else if (results.status === 'retreated') {
    state.combatState = null;
    gameState.set(state);
    saveSystem.save();
    navigation.goTo('hub');
  }

  _engine = null;
  _renderer = null;
}

// ── Controls ──

function cycleSpeed() {
  if (!_engine) return;
  const speeds = [1, 2, 3];
  const idx = speeds.indexOf(_engine.speed);
  const next = speeds[(idx + 1) % speeds.length];
  _engine.setSpeed(next);
  updateSpeedDisplay(next);
}

function togglePause() {
  if (!_engine) return;
  _engine.setPaused(!_engine.paused);
  const btn = document.getElementById('combat-pause');
  if (btn) btn.textContent = _engine.paused ? '▶' : '⏸';
}

function updateSpeedDisplay(speed) {
  const btn = document.getElementById('combat-speed');
  if (btn) btn.textContent = `${speed}×`;
}

function updateMasterSkillDisplay() {
  // MS counts are updated reactively by COMBAT_MASTER_SKILL_USED events
}
