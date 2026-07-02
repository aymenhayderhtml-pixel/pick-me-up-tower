# Known Limitations — Pick Me Up, Infinite Gacha: Tower Prototype

---

## Deferred Features (Intentionally Not in Prototype)

These features are documented in the architecture but were deferred to keep the prototype focused. The architecture is ready for them — each requires filling in stubs, not restructuring.

### Equipment System
- **Status:** Architecture ready. `HeroInstance.equipment` is `null`. `CombatStatPipeline` has a reserved step for equipment mods.
- **Requires:** `data/equipment-templates.json`, equipment UI, crafting system.
- **Plan reference:** Future Roadmap §21.1

### Artifacts & Relics
- **Status:** Architecture ready. `HeroInstance.artifactId` is `null`.
- **Requires:** Global artifact inventory, activation conditions.
- **Plan reference:** Future Roadmap §21.2

### Passive Abilities
- **Status:** Architecture ready. `HeroInstance.passives` is `[]`. `EffectResolver` supports `passive` as a skill type but no passive system exists.
- **Requires:** Passive trigger system, passive slot UI.

### Faction Synergy Bonuses
- **Status:** Architecture ready. `HeroInstance.affinity` is `null`. Factions are defined in hero templates but no synergy logic exists.
- **Requires:** Affinity matrix in data, bonus calculation in `CombatStatPipeline`.

### Base Building (Waiting Room)
- **Status:** Not implemented. No architecture stubs.
- **Plan reference:** Future Roadmap §21.4

### Multi-Party System
- **Status:** Architecture ready. `currentParty` would become `parties[]` array.
- **Plan reference:** Future Roadmap §21.5

### Cloud Saves & Cross-Platform
- **Status:** Not implemented. `SaveSystem` could be extended with a `remoteSync()` method.
- **Plan reference:** Future Roadmap §21.9

### Procedural Floor Generation (Beyond 30)
- **Status:** Architecture ready. `TowerSystem` already returns all floors from data. Procedural generation would add floors dynamically after id 30.
- **Requires:** Seed-based generation formula, template-based enemy composition.
- **Plan reference:** Future Roadmap §21.10

### Sound & Music
- **Status:** Not implemented. No audio system.
- **Plan reference:** Future Roadmap §21.13

### Story & Narrative
- **Status:** Not implemented. No dialogue system.
- **Plan reference:** Future Roadmap §21.12

---

## Technical Debt

### Intentional Compromises

| Area | Compromise | Impact | When to Fix |
|---|---|---|---|
| **State cloning** | `JSON.parse(JSON.stringify())` with `structuredClone()` fallback | ~1-3ms per `set()` at 300 heroes. Acceptable for prototype. | Before 1000+ heroes |
| **Roster lookups** | `Array.find()` O(n) on roster | Fine for ≤300 heroes. Slow at 1000+. | Before Server sync (Phase 3 in DB evolution) |
| **Hero UID generation** | `crypto.randomUUID()` with fallback to `Date.now()`+counter+random | Extremely low collision probability. Acceptable. | If collision ever detected |
| **Event subscription cleanup** | Manual `screenManager.track()` / `cleanup()` pattern | Works reliably if lifecycle is respected. Forgot cleanup = leak. | Add automatic leak detection |
| **DOM for combat portraits** | Individual divs per combatant (max 10) | Fine. No virtual scrolling needed at this scale. | Only if combat expands to 20+ entities |
| **No schema validation** | JSON configs are trusted | A typo in JSON can produce NaN/undefined in UI. | Before community content pipeline |
| **Save version migration** | Stub exists, no migration runs | If save format changes, old saves silently lose fields (hydrate with defaults). | Before any save-format change |
| **No automated tests** | No test framework | Manual testing only. | Before public release |

### Code Quality Notes

- All singletons are explicit exports (`export const eventBus = new EventBus()`). No globals.
- No inline styles except for data-driven values (rarity colors, element backgrounds, HP percentages).
- All animations use `transform` and `opacity` only — no layout-triggering properties.
- `prefers-reduced-motion` is supported globally.

---

## Known Bugs & Edge Cases

| Issue | Status | Notes |
|---|---|---|
| Navigation `back()` can skip screens if history is manipulated | Low priority | History stack only records `goTo()` calls. `back()` is reliable for normal use. |
| Summon screen `_animating` guard resets on screen re-enter | Resolved | Fixed in Phase 2.1. |
| Master Skill counts read from DOM | Resolved | Fixed in Phase 3.1 — now from CombatState. |
| HP bar updates via event tracking | Moderate | Renderer maintains `_hpValues` Map. Relies on every damage/heal/dot event being emitted. |
| Victory/Defeat screens receive params as snapshot | Correct by design | Data is not live — reflects state at combat end. Intentional. |
| Catch-up mechanic triggers once per wipe | Low priority | Only affects first summon after wipe. No counter reset needed. |

---

## Future Roadmap (Beyond Prototype)

These features are documented in the planning document's Future Roadmap Appendix (§21). Listed here for quick reference.

```
Short-term (after prototype polish):
  - Memorial screen with hero history
  - Hidden objectives on floors
  - Post-battle statistics display (stats already tracked)

Medium-term:
  - Equipment system (weapon, armor, accessory)
  - More hero templates (current: 10)
  - More enemy templates (current: 15)
  - Procedural floors 31-100

Long-term:
  - Artifacts & relics
  - Skill trees & learning
  - Base building (Waiting Room)
  - Multi-party system
  - Guilds & social
  - PvP & leaderboards
  - Seasonal events
  - Cloud saves & cross-platform
  - Advanced AI & tactics
  - Narrative & story
  - Sound effects & music
```

---

## Performance Budget (from Plan §17)

| Metric | Budget | Current Estimate |
|---|---|---|
| Total DOM nodes per screen | < 500 | ~200-300 (Hub, Roster) |
| Combat screen nodes | < 300 | ~50-80 (10 combatants × ~5-8 nodes) |
| Roster grid nodes | < 400 | ~10-100 (scales with roster size) |
| CSS animations concurrent | < 6 | 1-3 (active combatant highlight, damage float) |
| Nested DOM depth | < 12 | ~6 (screen > content > card > header > ...) |
| Game state | < 500KB | ~10-50KB |
| Total JS heap | < 50MB | ~5-15MB |

---

## Architecture Handoff Notes

### If Handing to Another Developer

1. **Start with Architecture.md** — understand the layer separation.
2. **Read the planning document** (`PMU_Tower_Prototype_Plan_Final.md`) for design philosophy.
3. **JSON configs are the game** — `data/*.json` controls all balance. No balance values in code.
4. **Frozen APIs** — systems in `js/systems/` have stable public methods. UI can be redesigned without touching systems.
5. **Screens receive data through navigation params** — never import another screen.
6. **All files are under 200 lines** — single responsibility per file.
7. **No build tools** — vanilla HTML/CSS/JS with ES modules. Open with any static server.

### If Returning After Months

1. `git log` to see recent changes.
2. Read `KnownLimitations.md` — know what's deferred, what's broken.
3. Check `data/` for any new JSON files (new content doesn't require engine changes).
4. The dependency graph should still match `Architecture.md` — if it doesn't, a refactor happened.
