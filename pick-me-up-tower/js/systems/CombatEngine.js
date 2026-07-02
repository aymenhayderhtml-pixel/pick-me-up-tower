/**
 * CombatEngine — pure combat simulation.
 *
 * Drives a fixed-timestep (100ms) simulation loop via requestAnimationFrame.
 * Never touches the DOM. Emits events for CombatRenderer to consume.
 *
 * ── Ownership ──
 * CombatEngine owns temporary combat state. GameState only changes at
 * battle boundaries (start/end/death) via HeroSystem and RewardSystem.
 *
 * ── Data-Driven ──
 * All skills resolved through EffectResolver. No skill-specific logic.
 * All stats read from hero/enemy templates. No hardcoded values.
 */
import { dataSystem } from '../core/DataSystem.js';
import { eventBus } from '../core/EventBus.js';
import { EffectResolver } from './EffectResolver.js';

const STEP_MS = 100;          // Fixed timestep per logic tick
const MIN_INTERVAL = 50;      // Minimum ticks between turns (speed cap)

// ── Combatant snapshot (immutable during combat, discarded after) ──

class Combatant {
  constructor(entity, type, template) {
    this.id = entity.uid || entity.id;
    this.type = type;                // 'hero' | 'enemy'
    this.name = entity.name;
    this.templateId = template.id;
    this.class = template.class || '';
    this.role = template.role || 'DPS';
    this.element = template.element || 'neutral';
    this.stats = { ...entity.stats };
    this.currentHp = entity.currentHp != null ? entity.currentHp : entity.stats.hp;
    this.maxHp = entity.maxHp || entity.stats.hp;
    this.skills = (entity.skills || []).map(s => ({ templateId: s.templateId, currentCooldown: s.currentCooldown || 0 }));
    this.isBoss = template.isBoss || false;
    this.isAlive = true;
    this.heroUid = entity.uid || null;
    this.nextActionAt = 0;
    this.buffs = [];     // { stat, multiplier, remainingTurns }
    this.dots = [];      // { damagePerTick, remainingTicks }
    this.stunned = false;
    this.stunTurns = 0;
  }

  get isHero() { return this.type === 'hero'; }
  get isEnemy() { return this.type === 'enemy'; }
}

// ── Combat Engine ──

export class CombatEngine {
  constructor() {
    this.state = null;
    this._running = false;
    this._rafId = null;
    this._lastTime = 0;
    this._accumulator = 0;
    this._speed = 1;
    this._paused = false;
    this._eventQueue = [];     // Batched events for the current tick
    this._startTime = 0;
    this._stats = null;
  }

  /** Start a battle with heroes, pre-built enemies, and clear conditions. */
  startBattle(partyHeroes, enemies, clearConditions = { killAll: true }) {
    if (partyHeroes.length === 0 || enemies.length === 0) return;

    this._startTime = performance.now();
    this._stats = {
      damageDone: 0,
      damageTaken: 0,
      healingDone: 0,
      longestCrit: 0,
      totalTurns: 0,
    };

    this.state = {
      status: 'active',       // 'active' | 'victory' | 'defeat' | 'retreated'
      turnNumber: 0,
      heroes: partyHeroes.map(h => {
        const tpl = dataSystem.heroTemplate(h.templateId) || {};
        return new Combatant(h, 'hero', tpl);
      }),
      enemies: enemies.map(e => new Combatant(e, 'enemy', e)),
      masterSkills: { heal: 3, buff: 2, retreat: 1 },
      victoryCondition: clearConditions,
    };

    // Seed initial action timers with SPD-based interval + variance
    const allCombatants = [...this.state.heroes, ...this.state.enemies];
    for (const c of allCombatants) {
      c.nextActionAt = this._actionInterval(c) * (0.9 + Math.random() * 0.2);
    }

    this._speed = 1;
    this._paused = false;
    this._running = true;
    this._lastTime = performance.now();
    this._accumulator = 0;

    eventBus.emit('COMBAT_STARTED', {
      heroes: this.state.heroes.map(c => this._combatantSnapshot(c)),
      enemies: this.state.enemies.map(c => this._combatantSnapshot(c)),
      victoryCondition: this.state.victoryCondition,
    });

    this._rafId = requestAnimationFrame(this._loop);
  }

  /** Pause/unpause the simulation. */
  setPaused(paused) {
    if (paused === this._paused) return;
    this._paused = paused;
    if (!paused) {
      this._lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._loop);
    }
    eventBus.emit('COMBAT_PAUSED', { paused });
  }

  /** Change simulation speed (1, 2, or 3). */
  setSpeed(speed) {
    this._speed = Math.max(1, Math.min(3, Math.round(speed)));
    eventBus.emit('COMBAT_SPEED_CHANGED', { speed: this._speed });
  }

  /** Use a master skill. Called by UI on player input. */
  useMasterSkill(skill) {
    if (!this.state || this.state.status !== 'active') return;
    if (this.state.masterSkills[skill] <= 0) return;

    this.state.masterSkills[skill]--;
    const remaining = { ...this.state.masterSkills };

    switch (skill) {
      case 'heal': {
        // Restore 30% HP to lowest % HP hero
        const target = this.state.heroes
          .filter(h => h.isAlive)
          .sort((a, b) => (a.currentHp / a.maxHp) - (b.currentHp / b.maxHp))[0];
        if (target) {
          const amount = Math.floor(target.maxHp * 0.3);
          target.currentHp = Math.min(target.maxHp, target.currentHp + amount);
          this._emit('MASTER_SKILL_USED', { skill, remaining, targetId: target.id, value: amount });
        }
        break;
      }
      case 'buff': {
        // +50% ATK for 3 turns to all heroes
        for (const h of this.state.heroes) {
          if (h.isAlive) {
            h.buffs.push({ stat: 'atk', multiplier: 1.5, remainingTurns: 3 });
          }
        }
        this._emit('MASTER_SKILL_USED', { skill, remaining, targetId: 'all_heroes', value: 1.5 });
        break;
      }
      case 'retreat': {
        this.state.status = 'retreated';
        this._running = false;
        cancelAnimationFrame(this._rafId);
        this._emit('COMBAT_RETREATED', { remaining: { ...this.state.masterSkills } });
        this._endCombat();
        return;
      }
    }
  }

  // ── Internal: The Loop ──

  _loop = (now) => {
    if (!this._running || this._paused) return;

    const delta = now - this._lastTime;
    this._lastTime = now;

    // Clamp delta to prevent spiral-of-death after tab switch
    this._accumulator += Math.min(delta, 5000) * this._speed;

    while (this._accumulator >= STEP_MS) {
      this._tick();
      this._accumulator -= STEP_MS;
      if (this.state.status !== 'active') break;
    }

    if (this.state.status === 'active') {
      this._rafId = requestAnimationFrame(this._loop);
    }
  };

  // ── Single Tick ──

  _tick() {
    this._eventQueue = [];
    this.state.turnNumber++;
    this._stats.totalTurns = this.state.turnNumber;

    const allCombatants = [...this.state.heroes, ...this.state.enemies].filter(c => c.isAlive);

    // 1. Cooldown tick + dot tick + buff tick
    for (const c of allCombatants) {
      for (const skill of c.skills) {
        if (skill.currentCooldown > 0) skill.currentCooldown--;
      }
      for (const buff of c.buffs) {
        buff.remainingTurns--;
      }
      c.buffs = c.buffs.filter(b => b.remainingTurns > 0);
      for (const dot of c.dots) {
        c.currentHp -= dot.damagePerTick;
        this._emit('COMBAT_DOT_TICK', { targetId: c.id, damage: dot.damagePerTick });
        dot.remainingTicks--;
      }
      c.dots = c.dots.filter(d => d.remainingTicks > 0);
      if (c.stunned) {
        c.stunTurns--;
        if (c.stunTurns <= 0) c.stunned = false;
      }
    }

    // Check death from dots
    this._checkDeaths(allCombatants);
    if (this.state.status !== 'active') return;

    // 2. Advance action timers
    for (const c of allCombatants) {
      c.nextActionAt -= 100; // Each tick is 100ms
    }

    // 3. Find combatants whose timer has expired
    const ready = allCombatants.filter(c => c.nextActionAt <= 0 && !c.stunned);
    if (ready.length === 0) return;

    // Sort by who expired first (most negative = waited longest)
    ready.sort((a, b) => a.nextActionAt - b.nextActionAt);

    // Process the first ready combatant
    const actor = ready[0];

    // 4. Select skill
    const skill = this._selectSkill(actor);

    // 5. Execute skill (resolves target internally)
    const resolvedEffects = EffectResolver.resolve(skill, actor, null);
    this._applyEffects(resolvedEffects, actor, skill);

    // 6. Set cooldown on the matching skill instance
    for (const s of actor.skills) {
      if (s.templateId === skill.id) {
        s.currentCooldown = skill.cooldown || 0;
      }
    }

    // 7. Reset action timer
    actor.nextActionAt += this._actionInterval(actor);

    // 8. Emit the action event
    const target = this._findPrimaryTarget(actor);
    this._emit('COMBAT_ACTION', {
      actorId: actor.id,
      skillId: skill.id,
      targetId: target ? target.id : null,
      effects: resolvedEffects,
      masterSkill: false,
    });

    // 9. Check victory/defeat
    this._checkDeaths([...this.state.heroes, ...this.state.enemies]);
  }

  // ── Target Selection ──

  _selectTarget(actor, allies, enemies) {
    const aliveEnemies = enemies.filter(e => e.isAlive);
    const aliveAllies = allies.filter(a => a.isAlive);
    if (aliveEnemies.length === 0 && actor.isHero) return null;
    if (aliveAllies.length === 0 && actor.isEnemy) return null;

    switch (actor.role) {
      case 'Tank':
        // Frontmost enemy = lowest index in aliveEnemies
        return aliveEnemies[0];
      case 'Healer':
        // Lowest HP % ally
        return aliveAllies.sort((a, b) => (a.currentHp / a.maxHp) - (b.currentHp / b.maxHp))[0];
      case 'Support':
        // Buff weakest ally (ally targeting) or debuff strongest enemy
        if (actor.isHero) {
          return aliveAllies.sort((a, b) => (a.currentHp / a.maxHp) - (b.currentHp / b.maxHp))[0];
        }
        return aliveEnemies[0];
      case 'DPS':
      default:
        // Lowest HP enemy (for heroes) or random hero (for enemies)
        if (actor.isHero) {
          return aliveEnemies.sort((a, b) => a.currentHp - b.currentHp)[0];
        }
        return aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
    }
  }

  // ── Skill Selection ──

  _selectSkill(actor) {
    const templates = actor.skills
      .map(s => ({ instance: s, template: dataSystem.skillTemplate(s.templateId) }))
      .filter(s => s.template && s.instance.currentCooldown === 0);

    // Prefer ultimates, then actives, fall back to basic attack
    const ultimate = templates.find(s => s.template.type === 'ultimate');
    if (ultimate) return ultimate.template;

    const active = templates.find(s => s.template.type === 'active');
    if (active) return active.template;

    // Basic attack always available
    const basic = dataSystem.skillTemplate('skill_basic_attack');
    if (basic) return basic;

    // Fallback: create a minimal attack on the fly (defensive)
    return { id: 'fallback_attack', name: 'Strike', targetType: 'single', damageType: 'physical', powerScale: 0.5, cooldown: 0, effects: [{ type: 'damage', value: '0.5xATK' }], animationKey: 'attack_basic' };
  }

  // ── Effect Application ──

  _applyEffects(effects, actor, skill) {
    const target = this._findPrimaryTarget(actor);
    if (!target) return;
    const targets = this._resolveTargets(actor, target, skill);

    for (const effect of effects) {
      switch (effect.type) {
        case 'damage': {
          for (const t of targets) {
            const dmg = this._calcDamage(actor, effect.value, t);
            t.currentHp -= dmg;
            this._emit('COMBAT_DAMAGE', { sourceId: actor.id, targetId: t.id, damage: dmg, isCrit: effect.isCrit, damageType: effect.damageType });
            // Accumulate combat stats
            if (actor.isHero && t.isEnemy) this._stats.damageDone += dmg;
            if (actor.isEnemy && t.isHero) this._stats.damageTaken += dmg;
            if (effect.isCrit && dmg > this._stats.longestCrit) this._stats.longestCrit = dmg;
          }
          break;
        }
        case 'heal': {
          for (const t of targets) {
            const amt = Math.floor(actor.stats.atk * effect.value);
            t.currentHp = Math.min(t.maxHp, t.currentHp + amt);
            this._emit('COMBAT_HEAL', { sourceId: actor.id, targetId: t.id, value: amt });
            if (actor.isHero) this._stats.healingDone += amt;
          }
          break;
        }
        case 'buff': {
          if (effect.stat && effect.multiplier && effect.duration) {
            for (const t of targets) {
              t.buffs.push({ stat: effect.stat, multiplier: effect.multiplier, remainingTurns: effect.duration });
            }
          }
          break;
        }
        case 'dot': {
          if (effect.value && effect.duration) {
            for (const t of targets) {
              const dpt = Math.floor(effect.value * (actor.stats.atk / 100));
              t.dots.push({ damagePerTick: dpt, remainingTicks: effect.duration });
            }
          }
          break;
        }
        case 'stun': {
          for (const t of targets) {
            t.stunned = true;
            t.stunTurns = effect.duration || 1;
          }
          break;
        }
        case 'lifesteal': {
          for (const t of targets) {
            const dmg = this._calcDamage(actor, effect.value, t);
            t.currentHp -= dmg;
            const heal = Math.floor(dmg * (effect.percent || 0.5));
            actor.currentHp = Math.min(actor.maxHp, actor.currentHp + heal);
            this._emit('COMBAT_DAMAGE', { sourceId: actor.id, targetId: t.id, damage: dmg, isCrit: effect.isCrit, damageType: effect.damageType });
            this._emit('COMBAT_HEAL', { sourceId: actor.id, targetId: actor.id, value: heal });
            if (actor.isHero) { this._stats.damageDone += dmg; this._stats.healingDone += heal; }
            if (effect.isCrit && dmg > this._stats.longestCrit) this._stats.longestCrit = dmg;
          }
          break;
        }
      }
    }
  }

  // ── Damage Formula ──

  _calcDamage(attacker, powerScale, defender) {
    const atk = this._resolveStat(attacker, 'atk');
    const def = this._resolveStat(defender, 'def');
    const base = Math.floor(atk * powerScale);
    const mitigated = Math.max(1, base - Math.floor(def * 0.5));
    const variance = mitigated * (0.9 + Math.random() * 0.2); // ±10%
    return Math.max(1, Math.round(variance));
  }

  /** Resolve a stat including buffs. */
  _resolveStat(combatant, stat) {
    let value = combatant.stats[stat] || 0;
    for (const buff of combatant.buffs) {
      if (buff.stat === stat) {
        value = Math.floor(value * buff.multiplier);
      }
    }
    return value;
  }

  // ── Helpers ──

  _actionInterval(combatant) {
    const spd = this._resolveStat(combatant, 'spd');
    return Math.max(MIN_INTERVAL, Math.floor(1000 / Math.max(1, spd)));
  }

  _findPrimaryTarget(actor) {
    const allies = actor.isHero ? this.state.heroes : this.state.enemies;
    const enemies = actor.isHero ? this.state.enemies : this.state.heroes;
    return this._selectTarget(actor, allies, enemies);
  }

  _resolveTargets(actor, primaryTarget, skill) {
    if (!skill || skill.targetType === 'single' || skill.targetType === 'self') {
      return [primaryTarget];
    }
    if (skill.targetType === 'all') {
      const enemies = actor.isHero ? this.state.enemies : this.state.heroes;
      return enemies.filter(e => e.isAlive);
    }
    if (skill.targetType === 'frontline') {
      const enemies = actor.isHero ? this.state.enemies : this.state.heroes;
      return enemies.filter(e => e.isAlive).slice(0, 2);
    }
    if (skill.targetType === 'backline') {
      const enemies = actor.isHero ? this.state.enemies : this.state.heroes;
      const alive = enemies.filter(e => e.isAlive);
      return alive.slice(Math.max(0, alive.length - 2));
    }
    return [primaryTarget];
  }

  /** Check for deaths and emit COMBAT_COMBATANT_DIED. */
  _checkDeaths(combatants) {
    for (const c of combatants) {
      if (c.currentHp <= 0 && c.isAlive) {
        c.isAlive = false;
        c.currentHp = 0;
        this._emit('COMBAT_COMBATANT_DIED', {
          id: c.id,
          type: c.type,
          name: c.name,
          isBoss: c.isBoss,
          heroUid: c.heroUid,
        });
      }
    }

    // Check victory/defeat
    const heroesAlive = this.state.heroes.some(h => h.isAlive);
    const enemiesAlive = this.state.enemies.some(e => e.isAlive);

    if (!heroesAlive) {
      this.state.status = 'defeat';
      this._endCombat();
    } else if (!enemiesAlive) {
      this.state.status = 'victory';
      this._endCombat();
    }
  }

  _endCombat() {
    this._running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    const fallenHeroes = this.state.heroes.filter(h => !h.isAlive).map(h => ({
      heroUid: h.heroUid,
      name: h.name,
      level: h.stats.level || 1,
    }));

    const survivingHeroes = this.state.heroes.filter(h => h.isAlive).map(h => ({
      heroUid: h.heroUid,
      name: h.name,
      currentHp: h.currentHp,
      maxHp: h.maxHp,
    }));

    eventBus.emit('COMBAT_RESULTS', {
      status: this.state.status,
      turnNumber: this.state.turnNumber,
      fallen: fallenHeroes,
      survivors: survivingHeroes,
      duration: Math.round(performance.now() - this._startTime),
      stats: this._stats ? { ...this._stats } : { damageDone: 0, damageTaken: 0, healingDone: 0, longestCrit: 0, totalTurns: 0 },
      masterSkillsUsed: {
        heal: 3 - this.state.masterSkills.heal,
        buff: 3 - this.state.masterSkills.buff,
        retreat: 1 - this.state.masterSkills.retreat,
      },
    });
  }

  _combatantSnapshot(c) {
    return {
      id: c.id,
      type: c.type,
      name: c.name,
      class: c.class,
      role: c.role,
      element: c.element,
      currentHp: c.currentHp,
      maxHp: c.maxHp,
      isAlive: c.isAlive,
      isBoss: c.isBoss,
      isHero: c.isHero,
    };
  }

  _emit(event, payload) {
    this._eventQueue.push({ event, payload });
    eventBus.emit(event, payload);
  }

  /** Get current combat snapshot for UI. */
  getSnapshot() {
    if (!this.state) return null;
    return {
      status: this.state.status,
      turnNumber: this.state.turnNumber,
      heroes: this.state.heroes.map(c => this._combatantSnapshot(c)),
      enemies: this.state.enemies.map(c => this._combatantSnapshot(c)),
      masterSkills: { ...this.state.masterSkills },
    };
  }

  get speed() { return this._speed; }
  get paused() { return this._paused; }
  get running() { return this._running; }
}
