/**
 * HeroSystem — hero lifecycle.
 *
 * Creates hero instances from templates, handles stat calculation,
 * level-up, filtering, sorting, and permadeath.
 * All hero data is data-driven via DataSystem — no hero values in code.
 *
 * Scales to 300+ heroes: O(n) array operations now, swap to Map<uid>
 * when roster exceeds 1000. Hero instance shape includes future slots
 * for equipment, artifacts, and passive abilities (all null/empty).
 */
import { gameState } from '../core/GameState.js';
import { dataSystem } from '../core/DataSystem.js';
import { eventBus } from '../core/EventBus.js';

let _uidCounter = Date.now();

function generateUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `hero_${++_uidCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

function generateName(template) {
  const preByPersonality = {
    Brave: ['Iron','Valiant','Bold','Steel','Fearless'],
    Cunning: ['Shadow','Silent','Swift','Cunning','Veiled'],
    Stoic: ['Stone','Firm','Unyielding','Grim','Steadfast'],
    Cheerful: ['Bright','Sunny','Merry','Golden','Light'],
    Brooding: ['Dark','Gloomy','Fallen','Bleak','Void'],
    Loyal: ['True','Faithful','Honest','Noble','Loyal'],
  };
  const suffixes = ['Blade','Heart','Guard','Warden','Fang','Soul','Song','Caller','Seeker','Prowler','Knight','Weaver'];
  const pool = preByPersonality[template.personality] || ['Iron','Shadow','Crimson'];
  const p = pool[Math.floor(Math.random() * pool.length)];
  const s = suffixes[Math.floor(Math.random() * suffixes.length)];
  return `${p} ${s}`;
}

export class HeroSystem {
  /** Create a hero instance from a template ID. */
  static createHero(templateId) {
    const template = dataSystem.heroTemplate(templateId);
    if (!template) {
      console.error(`[HeroSystem] Template not found: ${templateId}`);
      return null;
    }

    const stats = HeroSystem._calcStats(template, template.baseStats, 1);
    const skills = (template.skills || []).map(sid => {
      const tpl = dataSystem.skillTemplate(sid);
      return tpl ? { templateId: sid, currentCooldown: 0, level: 1 } : null;
    }).filter(Boolean);

    const hero = {
      uid: generateUID(),
      templateId: template.id,
      name: generateName(template),
      level: 1,
      currentHp: stats.hp,
      maxHp: stats.hp,
      stats,
      skills,
      exp: 0,
      expToLevel: HeroSystem._expForLevel(2),
      isAlive: true,
      totalFloorsCleared: 0,
      kills: 0,
      summonDate: Date.now(),
      deathFloor: 0,
      // Future expansion slots (null = not yet implemented)
      equipment: null,       // { weapon, armor, accessory } — Phase 6+
      artifactId: null,      // Equipped artifact ID — Phase 6+
      passives: [],          // Learned passive abilities — Phase 6+
      affinity: null,        // Faction affinity bonus — Phase 6+
    };

    const state = gameState.getMutable();
    state.roster.push(hero);
    state.player.totalSummons++;
    gameState.set(state);
    eventBus.emit('HERO_SUMMONED', { hero, template });
    return hero;
  }

  /** Calculate stats at a given level from template. */
  static _calcStats(template, baseStats, level) {
    const growth = template.growthStats || { hp: 0, atk: 0, def: 0, spd: 0 };
    const lvl = Math.max(1, level);
    const rarityMult = 1 + ((template.rarity || 1) - 1) * 0.3;
    return {
      hp: Math.floor((baseStats.hp + growth.hp * (lvl - 1)) * rarityMult),
      atk: Math.floor((baseStats.atk + growth.atk * (lvl - 1)) * rarityMult),
      def: Math.floor((baseStats.def + growth.def * (lvl - 1)) * rarityMult),
      spd: Math.floor((baseStats.spd + growth.spd * (lvl - 1)) * rarityMult),
    };
  }

  /** XP required to reach a given level. */
  static _expForLevel(level) {
    return 50 + (level - 1) * 25;
  }

  /** Add XP to a hero. Returns true if leveled up. Commits to GameState. */
  static addExp(heroUid, amount) {
    const state = gameState.getMutable();
    const hero = state.roster.find(h => h.uid === heroUid);
    if (!hero || !hero.isAlive) return false;

    const leveledUp = HeroSystem._applyExpRaw(hero, amount);

    if (leveledUp || amount > 0) {
      gameState.set(state);
      if (leveledUp) eventBus.emit('HERO_LEVEL_UP', { heroUid, level: hero.level });
    }

    return leveledUp;
  }

  /**
   * Apply XP to a hero object in-place without committing.
   * Used internally by addExp and externally by RewardSystem.
   * Returns true if the hero leveled up.
   */
  static _applyExpRaw(hero, amount) {
    if (!hero || !hero.isAlive) return false;

    hero.exp += amount;
    let leveledUp = false;

    while (hero.exp >= hero.expToLevel && hero.level < 100) {
      hero.exp -= hero.expToLevel;
      hero.level++;
      hero.expToLevel = HeroSystem._expForLevel(hero.level + 1);
      leveledUp = true;

      const template = dataSystem.heroTemplate(hero.templateId);
      if (template) {
        const newStats = HeroSystem._calcStats(template, template.baseStats, hero.level);
        hero.stats = newStats;
        hero.maxHp = newStats.hp;
      }
    }

    return leveledUp;
  }

  /** Mark a hero as dead (permadeath). Pushes to memorial. */
  static killHero(heroUid, floorNumber, deathCause = 'Defeated in combat', battleDuration = 0) {
    const state = gameState.getMutable();
    const hero = state.roster.find(h => h.uid === heroUid);
    if (!hero || !hero.isAlive) return false;

    hero.isAlive = false;
    hero.deathFloor = floorNumber;
    hero.currentHp = 0;
    state.player.totalHeroesLost++;
    state.currentParty = state.currentParty.filter(uid => uid !== heroUid);

    const template = dataSystem.heroTemplate(hero.templateId);
    state.memorial.push({
      name: hero.name,
      templateId: hero.templateId,
      class: template ? template.class : 'Unknown',
      rarity: template ? template.rarity : 1,
      element: template ? template.element : 'neutral',
      level: hero.level,
      floorOfDeath: floorNumber,
      floorsCleared: hero.totalFloorsCleared,
      kills: hero.kills,
      personality: template ? template.personality : '',
      summonDate: hero.summonDate,
      dateOfDeath: Date.now(),
      deathCause,
      battleDuration,
    });

    gameState.set(state);
    eventBus.emit('HERO_DIED', { hero, floorNumber });
    return true;
  }

  // ── Query Methods ──

  static getAliveHeroes() {
    return gameState.get().roster.filter(h => h.isAlive);
  }

  static getDeadHeroes() {
    return gameState.get().roster.filter(h => !h.isAlive);
  }

  static getHero(heroUid) {
    return gameState.get().roster.find(h => h.uid === heroUid) || null;
  }

  /** Filter roster by predicate. Returns a new array. */
  static filterRoster({ rarity, class: cls, element, aliveOnly = true } = {}) {
    let heroes = gameState.get().roster;
    if (aliveOnly) heroes = heroes.filter(h => h.isAlive);
    if (rarity !== undefined) heroes = heroes.filter(h => {
      const tpl = dataSystem.heroTemplate(h.templateId);
      return tpl && tpl.rarity === rarity;
    });
    if (cls) heroes = heroes.filter(h => {
      const tpl = dataSystem.heroTemplate(h.templateId);
      return tpl && tpl.class === cls;
    });
    if (element) heroes = heroes.filter(h => {
      const tpl = dataSystem.heroTemplate(h.templateId);
      return tpl && tpl.element === element;
    });
    return heroes;
  }

  /** Sort heroes by field. Returns a new array. */
  static sortHeroes(heroes, { by = 'level', order = 'desc' } = {}) {
    const cmp = order === 'desc' ? -1 : 1;
    const copy = [...heroes];
    copy.sort((a, b) => {
      let va, vb;
      switch (by) {
        case 'level': va = a.level; vb = b.level; break;
        case 'rarity': {
          const ta = dataSystem.heroTemplate(a.templateId);
          const tb = dataSystem.heroTemplate(b.templateId);
          va = ta ? ta.rarity : 0; vb = tb ? tb.rarity : 0;
          break;
        }
        case 'name': va = a.name; vb = b.name; return cmp * va.localeCompare(vb);
        case 'power': {
          va = HeroSystem._heroPower(a);
          vb = HeroSystem._heroPower(b);
          break;
        }
        default: va = a.level; vb = b.level;
      }
      return va > vb ? cmp : va < vb ? -cmp : 0;
    });
    return copy;
  }

  /** Calculate a hero's approximate power rating. */
  static _heroPower(hero) {
    return hero.stats.hp + hero.stats.atk * 2 + hero.stats.def * 1.5 + hero.stats.spd;
  }

  /** Calculate total party power from an array of hero UIDs. */
  static partyPower(partyUids) {
    const roster = gameState.get().roster;
    return partyUids.reduce((sum, uid) => {
      const hero = roster.find(h => h.uid === uid);
      return sum + (hero ? HeroSystem._heroPower(hero) : 0);
    }, 0);
  }

  /** Get all distinct class names from the roster (for filter options). */
  static getClassesInRoster() {
    const set = new Set();
    for (const hero of gameState.get().roster) {
      if (hero.isAlive) {
        const tpl = dataSystem.heroTemplate(hero.templateId);
        if (tpl) set.add(tpl.class);
      }
    }
    return [...set];
  }

  /** Get the template for a hero instance. */
  static getTemplate(hero) {
    return dataSystem.heroTemplate(hero.templateId);
  }
}
