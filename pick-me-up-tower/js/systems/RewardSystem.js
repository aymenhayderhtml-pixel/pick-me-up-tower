/**
 * RewardSystem — pure reward calculation.
 *
 * All reward values come from floor configs. No hardcoded numbers.
 * Handles first-clear bonus (2×) and replay reduction (0.5×).
 * Level-up detection is computed from XP amounts.
 *
 * Fully deterministic: all inputs are explicit parameters.
 * calculate() reads no globals. apply() only mutates its state argument.
 *
 * Also provides the catch-up mechanic modifier (progression rule,
 * owned here rather than in SummonSystem).
 */
import { HeroSystem } from './HeroSystem.js';

export class RewardSystem {
  /**
   * Calculate rewards for a completed floor.
   * All inputs explicit — no hidden GameState reads.
   *
   * @param {number} maxClearedFloor - Current max cleared from player state
   * @param {object} floorConfig - The floor's config object
   * @param {string[]} survivorUids - UIDs of surviving heroes
   * @param {object[]} roster - Full roster for hero lookups
   * @returns {{ gold, gems, exp, isFirstClear, survivors[] }}
   */
  static calculate(maxClearedFloor, floorConfig, survivorUids, roster) {
    const cfg = floorConfig;
    if (!cfg || !cfg.rewards) {
      return { gold: 0, gems: 0, exp: 0, isFirstClear: false, survivors: [], levelUps: [] };
    }

    const isFirstClear = maxClearedFloor < cfg.id;
    const rewardMult = isFirstClear ? 2 : 0.5;

    const gold = Math.floor((cfg.rewards.gold || 0) * rewardMult);
    const gems = Math.floor((cfg.rewards.gems || 0) * (isFirstClear ? 2 : 1));
    const exp = Math.floor((cfg.rewards.exp || 0) * rewardMult);

    const survivors = survivorUids.map(uid => {
      const hero = roster.find(h => h.uid === uid);
      if (!hero) return null;
      return {
        uid: hero.uid,
        name: hero.name,
        levelBefore: hero.level,
        levelAfter: hero.level,
        expGained: exp,
      };
    }).filter(Boolean);

    return { gold, gems, exp, isFirstClear, survivors };
  }

  /**
   * Apply rewards to a mutable state draft.
   * Only reads/modifies the provided state object.
   * Returns level-up data for the UI.
   */
  static apply(state, result, floorId) {
    state.player.totalGold += result.gold;
    if (result.gems) state.player.totalGems += result.gems;

    if (floorId > state.maxClearedFloor) {
      state.maxClearedFloor = floorId;
      if (!state.unlockedFloors.includes(floorId + 1)) {
        state.unlockedFloors.push(floorId + 1);
      }
    }

    const levelUps = [];
    for (const s of result.survivors) {
      const hero = state.roster.find(h => h.uid === s.uid);
      if (!hero) continue;
      hero.totalFloorsCleared++;
      hero.currentHp = hero.maxHp;
      const before = hero.level;
      HeroSystem._applyExpRaw(hero, result.exp);
      if (hero.level > before) {
        levelUps.push({ uid: hero.uid, name: hero.name, from: before, to: hero.level });
      }
    }
    return levelUps;
  }

  /**
   * Catch-up mechanic modifier.
   * If the player has suffered a total party wipe (no alive heroes but has history),
   * the next summon guarantees at least 3★.
   */
  static applyCatchUp(rolledRarity, roster) {
    const aliveCount = roster.filter(h => h.isAlive).length;
    const hasHistory = roster.length > 0;
    if (rolledRarity < 3 && aliveCount === 0 && hasHistory) return 3;
    return rolledRarity;
  }

  /** Check if the player has lost all heroes (total party wipe). */
  static isTotalWipe(roster) {
    return roster.filter(h => h.isAlive).length === 0;
  }
}
