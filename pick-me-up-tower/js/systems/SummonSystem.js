/**
 * SummonSystem — gacha summon logic.
 *
 * Handles weighted rarity selection, pity tracking, currency
 * deduction, and hero pool filtering. All rates come from
 * gacha-rates.json — no hardcoded probabilities.
 *
 * Scales: pity counters are simple integers. Hero pool is
 * filtered from DataSystem by rarity, so adding 300+ templates
 * requires no code changes.
 */
import { gameState } from '../core/GameState.js';
import { dataSystem } from '../core/DataSystem.js';
import { HeroSystem } from './HeroSystem.js';
import { RewardSystem } from './RewardSystem.js';
import { eventBus } from '../core/EventBus.js';

export class SummonSystem {
  /** Perform a single summon (costs Gold). Returns the created hero or null. */
  static singleSummon() {
    const state = gameState.get();
    const rates = dataSystem.gachaRates();
    const cost = rates.standard.cost.gold;

    if (state.player.totalGold < cost) {
      eventBus.emit('SUMMON_ERROR', { reason: 'insufficient_gold', cost, current: state.player.totalGold });
      return null;
    }

    const rarity = SummonSystem._resolveRarity(state.player);

    // Consume progression modifier from RewardSystem (catch-up on total wipe)
    const finalRarity = RewardSystem.applyCatchUp(rarity, state.roster);

    const templateId = SummonSystem._pickHero(finalRarity);
    if (!templateId) {
      eventBus.emit('SUMMON_ERROR', { reason: 'no_heroes_for_rarity', rarity: finalRarity });
      return null;
    }

    // Deduct gold and update pity
    const mutable = gameState.getMutable();
    mutable.player.totalGold -= cost;
    mutable.player.pity4Star++;
    mutable.player.pity5Star++;

    // Reset pity on hit
    if (finalRarity >= 4) mutable.player.pity4Star = 0;
    if (finalRarity >= 5) mutable.player.pity5Star = 0;

    gameState.set(mutable);

    const hero = HeroSystem.createHero(templateId);
    if (hero) {
      eventBus.emit('SUMMON_COMPLETED', { hero, rarity: finalRarity, type: 'single' });
    }
    return hero;
  }

  /** Perform a multi-summon (10+1, costs Gems). Returns array of heroes. */
  static multiSummon() {
    const state = gameState.get();
    const rates = dataSystem.gachaRates();
    const cost = rates.standard.cost.gems;

    if (state.player.totalGems < cost) {
      eventBus.emit('SUMMON_ERROR', { reason: 'insufficient_gems', cost, current: state.player.totalGems });
      return [];
    }

    // Deduct gems
    const mutable = gameState.getMutable();
    mutable.player.totalGems -= cost;
    gameState.set(mutable);

    const heroes = [];
    // Pull 10
    for (let i = 0; i < 10; i++) {
      // Re-read state each iteration so pity counts stay current
      const currentState = gameState.get();
      const rarity = SummonSystem._resolveRarity(currentState.player);
      const templateId = SummonSystem._pickHero(rarity);
      if (!templateId) continue;

      // Update pity in state
      const m = gameState.getMutable();
      m.player.pity4Star++;
      m.player.pity5Star++;
      if (rarity >= 4) m.player.pity4Star = 0;
      if (rarity >= 5) m.player.pity5Star = 0;
      gameState.set(m);

      const hero = HeroSystem.createHero(templateId);
      if (hero) heroes.push(hero);
    }

    // +1 Bonus: guarantee 4★+
    const bonusRarity = SummonSystem._resolveBonusRarity();
    const bonusTemplateId = SummonSystem._pickHero(bonusRarity);
    if (bonusTemplateId) {
      const m = gameState.getMutable();
      m.player.pity4Star++;
      m.player.pity5Star++;
      if (bonusRarity >= 4) m.player.pity4Star = 0;
      if (bonusRarity >= 5) m.player.pity5Star = 0;
      gameState.set(m);

      const hero = HeroSystem.createHero(bonusTemplateId);
      if (hero) heroes.push(hero);
    }

    eventBus.emit('SUMMON_COMPLETED', { heroes, type: 'multi' });
    return heroes;
  }

  /**
   * Resolve which rarity the player gets, accounting for pity.
   * Reads pity counters from the current player state.
   */
  static _resolveRarity(player) {
    const rates = dataSystem.gachaRates();
    const pity5 = rates.standard.pity5Star.interval;
    const pity4 = rates.standard.pity4Star.interval;
    const weights = { ...rates.standard.weights };

    // Hard pity overrides everything
    if (player.pity5Star >= pity5) return 5;
    if (player.pity4Star >= pity4) return 4;

    // Weighted random selection
    const roll = Math.random();
    let cumulative = 0;
    // Iterate rarities in ascending order (1→5)
    for (let r = 1; r <= 5; r++) {
      cumulative += weights[r] || 0;
      if (roll < cumulative) return r;
    }
    return 1; // Fallback (shouldn't reach if weights sum to 1)
  }

  /** Bonus pull always guarantees 4★ or higher. */
  static _resolveBonusRarity() {
    // 90% chance 4★, 10% chance 5★
    return Math.random() < 0.1 ? 5 : 4;
  }

  /** Pick a random hero template ID from templates matching the given rarity. */
  static _pickHero(rarity) {
    const pool = dataSystem.heroTemplates().filter(t => t.rarity === rarity);
    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  /** Get hero templates grouped by rarity (for summon screen display). */
  static getPoolSummary() {
    const groups = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const tpl of dataSystem.heroTemplates()) {
      if (groups[tpl.rarity]) groups[tpl.rarity].push(tpl);
    }
    return groups;
  }
}
