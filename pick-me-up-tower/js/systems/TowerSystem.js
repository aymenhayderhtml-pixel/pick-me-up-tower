/**
 * TowerSystem — tower progression and floor management.
 *
 * Pure data module. Reads floor configs from DataSystem,
 * reads/writes progression state through GameState.
 * No DOM. No UI logic.
 *
 * Architecture scales to 100+ floors: all data-driven,
 * no special-casing per floor number.
 */
import { gameState } from '../core/GameState.js';
import { dataSystem } from '../core/DataSystem.js';
import { eventBus } from '../core/EventBus.js';

export class TowerSystem {
  /** Get all floor configs with computed state. */
  static getFloors() {
    const configs = dataSystem.floorConfigs();
    const state = gameState.get();
    const unlocked = new Set(state.unlockedFloors);
    const maxCleared = state.maxClearedFloor;

    return configs.map(cfg => {
      const isUnlocked = unlocked.has(cfg.id);
      const isCleared = cfg.id <= maxCleared;
      const isCurrent = cfg.id === maxCleared + 1;
      const isBoss = cfg.type === 'boss';

      return {
        ...cfg,
        state: isCleared ? 'cleared' : isCurrent ? 'current' : isUnlocked ? 'unlocked' : 'locked',
        isUnlocked,
        isCleared,
        isCurrent,
        isBoss,
      };
    });
  }

  /** Get the state of a single floor. */
  static getFloorState(floorId) {
    const floors = TowerSystem.getFloors();
    return floors.find(f => f.id === floorId) || null;
  }

  /** Check if a floor can be entered. */
  static canEnter(floorId) {
    const state = gameState.get();
    return state.unlockedFloors.includes(floorId);
  }

  /** Unlock the next floor after clearing floorId. */
  static unlockNext(floorId) {
    const state = gameState.getMutable();
    const nextId = floorId + 1;

    if (!state.unlockedFloors.includes(nextId)) {
      state.unlockedFloors.push(nextId);
    }
    if (floorId > state.maxClearedFloor) {
      state.maxClearedFloor = floorId;
    }
    gameState.set(state);
    eventBus.emit('FLOOR_UNLOCKED', { floorId: nextId });
  }

  /** Calculate rewards for a floor, applying first-clear bonus or replay reduction. */
  static calculateRewards(floorId) {
    const cfg = dataSystem.floorConfig(floorId);
    if (!cfg || !cfg.rewards) return { gold: 0, gems: 0, exp: 0 };

    const state = gameState.get();
    const isFirstClear = state.maxClearedFloor < floorId;
    const multiplier = isFirstClear ? 2 : 0.5; // First clear = 2x, replay = 0.5x

    return {
      gold: Math.floor((cfg.rewards.gold || 0) * multiplier),
      gems: Math.floor((cfg.rewards.gems || 0) * (isFirstClear ? 2 : 1)),
      exp: Math.floor((cfg.rewards.exp || 0) * multiplier),
      isFirstClear,
    };
  }

  /** Load enemy instances for a floor (returns battle-ready enemy objects). */
  static loadEnemies(floorId) {
    const cfg = dataSystem.floorConfig(floorId);
    if (!cfg) return [];

    const enemies = [];

    // Add boss first (if boss floor)
    if (cfg.bossEnemy) {
      const template = dataSystem.enemyTemplate(cfg.bossEnemy);
      if (template) {
        enemies.push({
          uid: `enemy_boss_${template.id}`,
          templateId: template.id,
          name: template.name,
          stats: { ...template.stats },
          currentHp: template.stats.hp,
          maxHp: template.stats.hp,
          skills: (template.skills || []).map(sid => ({ templateId: sid, currentCooldown: 0 })),
          isAlive: true,
          isBoss: true,
        });
      }
    }

    // Add normal enemies
    for (const group of (cfg.enemies || [])) {
      const template = dataSystem.enemyTemplate(group.templateId);
      if (!template) continue;

      for (let i = 0; i < group.count; i++) {
        enemies.push({
          uid: `enemy_${template.id}_${i}`,
          templateId: template.id,
          name: template.name,
          stats: { ...template.stats },
          currentHp: template.stats.hp,
          maxHp: template.stats.hp,
          skills: (template.skills || []).map(sid => ({ templateId: sid, currentCooldown: 0 })),
          isAlive: true,
          isBoss: false,
        });
      }
    }

    return enemies;
  }

  /** Get the highest recommended power among unlocked floors. */
  static maxRecommendedPower() {
    const floors = TowerSystem.getFloors();
    return Math.max(...floors.filter(f => f.isUnlocked).map(f => f.recommendedPower || 0), 0);
  }
}
