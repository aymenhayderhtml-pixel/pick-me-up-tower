/**
 * EffectResolver — pure data-driven effect computation.
 *
 * Takes a skill template, actor stats, and target stats, and returns
 * resolved effect objects with actual numeric values.
 *
 * No mutations. No DOM. No game logic beyond what the effect definition
 * describes. Adding a new effect type = adding one handler function.
 */
export class EffectResolver {
  /** Resolve a skill's effects against actor → target. Returns array of resolved effects. */
  static resolve(skillTemplate, actor, target) {
    if (!skillTemplate || !skillTemplate.effects) return [];

    return skillTemplate.effects.map(effect => {
      const handler = EffectResolver._handlers[effect.type];
      if (!handler) {
        console.warn(`[EffectResolver] Unknown effect type: ${effect.type}`);
        return null;
      }
      return handler(effect, skillTemplate, actor, target);
    }).filter(Boolean);
  }

  /** Resolve the numeric multiplier from a value string like "1.3xATK" */
  static _parseMultiplier(valueStr, actor) {
    if (!valueStr || typeof valueStr === 'number') return valueStr || 0;
    const match = valueStr.match(/^([\d.]+)x(\w+)$/i);
    if (match) {
      const mult = parseFloat(match[1]);
      const stat = match[2].toUpperCase();
      return actor.stats[stat.toLowerCase()] ? Math.floor(actor.stats[stat.toLowerCase()] * mult) : 0;
    }
    return parseFloat(valueStr) || 0;
  }

  /** Check for critical hit. Base 5% + SPD * 0.1%. */
  static _isCrit(actor) {
    const chance = 0.05 + (actor.stats.spd || 0) * 0.001;
    return Math.random() < chance;
  }

  /** Resolve a damage effect. */
  static _resolveDamage(effect, skill, actor) {
    const value = EffectResolver._parseMultiplier(effect.value, actor);
    return { type: 'damage', value, damageType: skill.damageType || 'physical', isCrit: EffectResolver._isCrit(actor) };
  }

  /** Resolve a heal effect. */
  static _resolveHeal(effect, skill, actor) {
    const value = EffectResolver._parseMultiplier(effect.value, actor);
    return { type: 'heal', value, isCrit: false };
  }

  /** Resolve a buff effect. */
  static _resolveBuff(effect) {
    return { type: 'buff', stat: effect.stat, multiplier: effect.multiplier, duration: effect.duration };
  }

  /** Resolve a damage-over-time effect. */
  static _resolveDot(effect) {
    const value = EffectResolver._parseMultiplier(effect.value, { stats: { atk: 100 } });
    return { type: 'dot', value: effect.value, duration: effect.duration };
  }

  /** Resolve a stun effect. */
  static _resolveStun(effect) {
    return { type: 'stun', duration: effect.duration || 1 };
  }

  /** Resolve a lifesteal effect. */
  static _resolveLifesteal(effect, skill, actor) {
    const value = EffectResolver._parseMultiplier(effect.value, actor);
    return { type: 'lifesteal', value, percent: effect.percent || 0.5, isCrit: EffectResolver._isCrit(actor) };
  }

  /** Resolve an execute effect. */
  static _resolveExecute(effect) {
    return { type: 'execute', threshold: effect.threshold || 0.3, multiplier: effect.multiplier || 3.0 };
  }

  /** Handler lookup table — adding a new effect type means adding one entry here. */
  static _handlers = {
    damage:    (e, s, a) => EffectResolver._resolveDamage(e, s, a),
    heal:      (e, s, a) => EffectResolver._resolveHeal(e, s, a),
    buff:      (e)       => EffectResolver._resolveBuff(e),
    dot:       (e)       => EffectResolver._resolveDot(e),
    stun:      (e)       => EffectResolver._resolveStun(e),
    lifesteal: (e, s, a) => EffectResolver._resolveLifesteal(e, s, a),
    execute:   (e)       => EffectResolver._resolveExecute(e),
  };
}
