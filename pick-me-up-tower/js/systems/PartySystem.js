/**
 * PartySystem — party formation and validation.
 *
 * Pure data module. No DOM. No GameState writes.
 * All validation logic lives here — never duplicated in UI.
 *
 * Slot roles: Frontline (2), Midline (2), Backline (1)
 */
import { gameState } from '../core/GameState.js';
import { HeroSystem } from './HeroSystem.js';

export class PartySystem {
  static MAX_SIZE = 5;
  static MIN_SIZE = 1;

  /** Slot configuration with role labels. */
  static SLOTS = [
    { index: 0, role: 'Frontline', row: 0 },
    { index: 1, role: 'Frontline', row: 0 },
    { index: 2, role: 'Midline',   row: 1 },
    { index: 3, role: 'Midline',   row: 1 },
    { index: 4, role: 'Backline',  row: 2 },
  ];

  /** Validate a party. Returns { valid, errors[] }. */
  static validate(partyUids) {
    const errors = [];
    const roster = gameState.get().roster;

    if (!Array.isArray(partyUids)) {
      return { valid: false, errors: ['No party data'] };
    }

    if (partyUids.length < PartySystem.MIN_SIZE) {
      errors.push(`Need at least ${PartySystem.MIN_SIZE} hero`);
    }

    if (partyUids.length > PartySystem.MAX_SIZE) {
      errors.push(`Maximum ${PartySystem.MAX_SIZE} heroes`);
    }

    // Check for duplicates
    const unique = new Set(partyUids);
    if (unique.size !== partyUids.length) {
      errors.push('Duplicate heroes');
    }

    // Check each hero exists and is alive
    for (const uid of partyUids) {
      const hero = roster.find(h => h.uid === uid);
      if (!hero) {
        errors.push(`Hero ${uid} not found`);
      } else if (!hero.isAlive) {
        errors.push(`${hero.name} is dead`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /** Check if a hero can be added to a party. */
  static canAdd(partyUids, heroUid) {
    if (partyUids.length >= PartySystem.MAX_SIZE) return { allowed: false, reason: 'Party full' };
    if (partyUids.includes(heroUid)) return { allowed: false, reason: 'Already in party' };
    const hero = gameState.get().roster.find(h => h.uid === heroUid);
    if (!hero || !hero.isAlive) return { allowed: false, reason: 'Hero is dead' };
    return { allowed: true };
  }

  /** Calculate total party power. */
  static calculatePower(partyUids) {
    return HeroSystem.partyPower(partyUids);
  }

  /** Get the slot role for a given slot index. */
  static slotRole(index) {
    return PartySystem.SLOTS[index] || { index, role: 'Unknown', row: 0 };
  }

  /** Get the current party from GameState, auto-removing dead heroes. */
  static getCurrentParty() {
    const state = gameState.get();
    const roster = state.roster;
    const aliveUids = new Set(roster.filter(h => h.isAlive).map(h => h.uid));
    const clean = state.currentParty.filter(uid => aliveUids.has(uid));

    // Auto-fix: if dead heroes were in the party, write the cleaned version
    if (clean.length !== state.currentParty.length) {
      const mutable = gameState.getMutable();
      mutable.currentParty = clean;
      gameState.set(mutable);
    }

    return clean;
  }

  /** Set the current party in GameState. */
  static setParty(partyUids) {
    const result = PartySystem.validate(partyUids);
    if (!result.valid) return result;

    const mutable = gameState.getMutable();
    mutable.currentParty = partyUids;
    gameState.set(mutable);
    return { valid: true, errors: [] };
  }

  /** Get hero objects for the current party. */
  static getPartyHeroes() {
    const state = gameState.get();
    return state.currentParty
      .map(uid => state.roster.find(h => h.uid === uid))
      .filter(Boolean);
  }
}
