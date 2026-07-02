# Architecture — Pick Me Up, Infinite Gacha: Tower Prototype

---

## Final System Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                        ENTRY POINT                               │
│  main.js — boot sequence, screen registration, auto-save setup  │
└─────────────────────┬────────────────────────────────────────────┘
                      │
          ┌───────────┼───────────┐
          ▼           ▼           ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────────┐
│    CORE LAYER   │ │   SYSTEM LAYER  │ │       UI LAYER          │
│                 │ │                 │ │                         │
│ EventBus        │ │ NavigationSystem│ │ ScreenManager           │
│  pub/sub events │ │  screen router  │ │  lifecycle coordinator  │
│                 │ │  nav params     │ │                         │
│ DataSystem      │ │ HeroSystem      │ │ TitleScreen             │
│  JSON configs   │ │  create/lvl/kill│ │  continue/new game      │
│                 │ │  filter/sort    │ │                         │
│ GameState       │ │ PartySystem     │ │ HubScreen               │
│  single truth   │ │  validate/slots │ │  status + nav grid      │
│  immutable      │ │  power calc     │ │                         │
│                 │ │                 │ │ TowerSelectScreen       │
│ SaveSystem      │ │ TowerSystem     │ │  floor list + states    │
│  localStorage   │ │  floors/unlock  │ │  reward preview         │
│  checksum       │ │  enemies/reward │ │                         │
│  export/import  │ │                 │ │ PartySelectScreen       │
│                 │ │ SummonSystem    │ │  slot assign/remove     │
│                 │ │  gacha + pity   │ │  power comparison       │
│                 │ │                 │ │                         │
│                 │ │ RewardSystem    │ │ CombatScreen            │
│                 │ │  reward calc    │ │  engine + renderer      │
│                 │ │  catch-up mod   │ │  results handler        │
│                 │ │                 │ │                         │
│                 │ │ CombatEngine    │ │ CombatRenderer          │
│                 │ │  rAF timestep   │ │  DOM + pools + anims    │
│                 │ │  turn queue     │ │                         │
│                 │ │  damage calc    │ │ RosterScreen            │
│                 │ │  master skills  │ │  sort/filter/inspect    │
│                 │ │  stats accum    │ │  HeroCard component     │
│                 │ │                 │ │                         │
│                 │ │ EffectResolver  │ │ SummonScreen            │
│                 │ │  effect table   │ │  single/multi + reveal  │
│                 │ │                 │ │                         │
│                 │ │                 │ │ VictoryScreen           │
│                 │ │                 │ │  rewards + level-ups    │
│                 │ │                 │ │                         │
│                 │ │                 │ │ DefeatScreen            │
│                 │ │                 │ │  permadeath confirm     │
└─────────────────┘ └─────────────────┘ └─────────────────────────┘
```

---

## Module Responsibilities

### Core Layer (`js/core/`)

| Module | Responsibility | Imports |
|---|---|---|
| **EventBus** | Publish/subscribe event system. Queued processing prevents race conditions. Depth limit (100) prevents infinite loops. | _none_ |
| **DataSystem** | Fetches all JSON config files at startup. Provides typed getters (`heroTemplate(id)`, `floorConfig(id)`, etc.). Falls back to defaults on load failure. | _none_ |
| **GameState** | Single source of truth for all mutable player data. Immutable reads (`get()` returns frozen deep clone). Mutable writes via `getMutable()` → modify → `set()`. Per-key listeners for targeted reactivity. | EventBus |
| **SaveSystem** | localStorage persistence with CRC32 checksum. Auto-save debounced on state change, immediate on combat boundaries. Export/import as JSON. Session backup in memory. | GameState, EventBus |

### System Layer (`js/systems/`)

| Module | Responsibility | Imports |
|---|---|---|
| **NavigationSystem** | Screen router. Register screens, navigate with optional params (`goTo(name, params)`). History stack for back navigation. Combat lock prevents navigation during battle. Params are the only screen-to-screen communication channel. | EventBus |
| **HeroSystem** | Hero lifecycle: creation from templates, stat calculation with rarity multiplier, XP/leveling, permadeath with memorial entry. Filtering/sorting/query methods. Future-proof instance shape (equipment, artifact, passive, affinity slots are null). | GameState, DataSystem, EventBus |
| **PartySystem** | Party validation (size, alive-only, no duplicates). 5 slot roles (Frontline×2, Midline×2, Backline×1). Power calculation. Auto-removes dead heroes from saved party. | GameState, HeroSystem |
| **TowerSystem** | Floor state machine (locked/unlocked/cleared/current/boss). Enemy composition loading. Reward calculation with first-clear bonus. Scales to 100+ floors via data. | GameState, DataSystem, EventBus |
| **SummonSystem** | Weighted gacha with pity counters (50 for 4★, 100 for 5★). Single/multi summon (10+1). Hero pool filtered by rarity from DataSystem. Consumes `RewardSystem.applyCatchUp()` for progression modifiers. | GameState, DataSystem, HeroSystem, RewardSystem, EventBus |
| **RewardSystem** | Pure deterministic reward calculation. `calculate()` takes explicit params (no globals). `apply()` mutates a provided state draft. `applyCatchUp()` — progression modifier for total-wipe protection. | HeroSystem |
| **CombatEngine** | Pure combat simulation. rAF-driven fixed timestep (100ms logic steps). Turn queue by SPD. AI targeting by role. Data-driven skill execution via EffectResolver. Master Skills (heal/buff/retreat). Statistics accumulator per battle. Never touches DOM. | DataSystem, EventBus, EffectResolver |
| **EffectResolver** | Pure effect computation. Handler table: damage, heal, buff, dot, stun, lifesteal, execute. Adding an effect type = adding one handler function. No skill-specific logic. | _none_ |

### UI Layer (`js/ui/`)

| Module | Responsibility |
|---|---|
| **ScreenManager** | Screen lifecycle (init/cleanup). Tracks event subscriptions for automatic cleanup. DOM helpers (setText, create, toggle, formatNumber). |
| **TitleScreen** | Logo, Continue (if save exists), New Game. Modal confirmation for save deletion. Focus trap + Escape handling. |
| **HubScreen** | Currency bar (gold/gems), 4 status cards (floor, heroes, summons), 4 nav buttons (tower/roster/summon/settings). Live state updates. |
| **TowerSelectScreen** | Scrollable floor list with state-coded tiles. Reward preview on each tile. Passes floorId via `navigation.goTo('party-select', { floorId })`. |
| **PartySelectScreen** | Floor info header, 5 role-labeled slots, hero roster with assign/remove. Power comparison bar. Receives floorId from navigation params. Passes combat data via `navigation.goTo('combat', { partyUids, floorId })`. |
| **CombatScreen** | Controller: creates CombatEngine + CombatRenderer per battle. Binds speed/pause/MS buttons. Reads battle params from navigation. Handles results (victory/defeat/retreat) through RewardSystem + HeroSystem. Calls permadeath before navigation. |
| **CombatRenderer** | Visual layer. Subscribes to engine events. Object pools for damage numbers (12) and effects (12). CSS animations (flash, crit, heal, death). HP bar tracking from events. Never computes game logic. |
| **RosterScreen** | Sort/filter grid (rarity, class, element, alive-only). Tap card → inspect modal with HeroCard.detailed(). |
| **HeroCard** | Compact (roster grid card) + Detailed (stats/skills/identity history). CSS-based visuals, no images. |
| **SummonScreen** | Currency display, single/multi buttons, pity counters, hero pool listing, staggered result reveal. Toast on insufficient currency. |
| **VictoryScreen** | Gold/gems/XP breakdown, survivor list with level-up notifications, Next Floor or Return to Hub. All data from navigation params. |
| **DefeatScreen** | Fallen heroes (grayed), survivors, total-wipe warning. "I understand" checkbox enables Continue. Permadeath already executed by CombatScreen. |

---

## Public APIs (Frozen)

### EventBus
```
on(event, fn)        → unsubscribe fn
off(event, fn)
emit(event, payload)
clear()
```

### GameState
```
get()                → frozen deep clone
getMutable()         → mutable clone
set(newState)
reset()
on(key, fn)          → unsubscribe fn
hydrate(savedState)
```

### SaveSystem
```
save()
load()               → boolean
deleteSave()
exportSave()
importSave(file)     → Promise
scheduleSave(ms)
```

### DataSystem
```
heroTemplate(id)     → HeroTemplate | null
heroTemplates()      → HeroTemplate[]
enemyTemplate(id)    → EnemyTemplate | null
enemyTemplates()     → EnemyTemplate[]
floorConfig(id)      → FloorConfig | null
floorConfigs()       → FloorConfig[]
skillTemplate(id)    → SkillTemplate | null
skillTemplates()     → SkillTemplate[]
gachaRates()         → GachaConfig
dropTables()         → DropTable[]
```

### HeroSystem
```
createHero(templateId)     → HeroInstance | null
addExp(heroUid, amount)    → boolean (leveled up?)
killHero(uid, floor, cause?, duration?)
getAliveHeroes()            → HeroInstance[]
getDeadHeroes()             → HeroInstance[]
getHero(uid)                → HeroInstance | null
filterRoster({ rarity?, class?, element?, aliveOnly }) → HeroInstance[]
sortHeroes(heroes, { by?, order? }) → HeroInstance[]
partyPower(partyUids)       → number
getTemplate(hero)           → HeroTemplate | null
getClassesInRoster()        → string[]
```

### NavigationSystem
```
register(name, { enter?, leave? })
goTo(name, params?)
back()
getParams()          → object | null
lockCombat()
unlockCombat()
current              → string
```

### RewardSystem
```
calculate(maxClearedFloor, floorConfig, survivorUids, roster) → RewardResult
apply(state, result, floorId) → levelUps[]
applyCatchUp(rolledRarity, roster) → number (rarity)
isTotalWipe(roster) → boolean
```

### TowerSystem
```
getFloors()          → FloorWithState[]
getFloorState(id)    → FloorWithState | null
canEnter(id)         → boolean
unlockNext(id)
calculateRewards(id) → RewardPreview
loadEnemies(id)      → EnemyInstance[]
maxRecommendedPower() → number
```

### PartySystem
```
validate(partyUids)  → { valid, errors[] }
canAdd(partyUids, heroUid) → { allowed, reason }
calculatePower(partyUids) → number
setParty(partyUids)  → { valid, errors[] }
getCurrentParty()    → string[] (auto-cleans dead)
getPartyHeroes()     → HeroInstance[]
SLOTS                → [{ index, role, row }]
```

### CombatEngine
```
new CombatEngine()
startBattle(heroes, enemies, clearConditions)
setPaused(bool)
setSpeed(1|2|3)
useMasterSkill('heal'|'buff'|'retreat')
getSnapshot()        → CombatSnapshot | null
speed                → number
paused               → boolean
running              → boolean
```

---

## Event Flow

```
PUBLISHER → EventBus → SUBSCRIBERS

State Change:        GameState.set() → STATE_CHANGED → all listeners
Screen Navigation:   NavigationSystem → SCREEN_CHANGED → analytics
Hero Summoned:       HeroSystem → HERO_SUMMONED → RosterUI, Toast
Hero Died:           HeroSystem → HERO_DIED → RosterUI, Memorial
Hero Level Up:       HeroSystem → HERO_LEVEL_UP → VictoryUI
Floor Unlocked:      TowerSystem → FLOOR_UNLOCKED → TowerSelectUI
Summon Complete:     SummonSystem → SUMMON_COMPLETED → SummonUI
Summon Error:        SummonSystem → SUMMON_ERROR → Toast
Save Complete:       SaveSystem → SAVE_COMPLETED → UI timestamp

Combat Events:       CombatEngine →
  COMBAT_STARTED     → CombatRenderer (build DOM)
  COMBAT_ACTION      → CombatRenderer (highlight actor)
  COMBAT_DAMAGE      → CombatRenderer (show number, update HP bar)
  COMBAT_HEAL        → CombatRenderer (show number, update HP bar)
  COMBAT_DOT_TICK    → CombatRenderer (show dot damage)
  COMBAT_COMBATANT_DIED → CombatRenderer (gray out)
  COMBAT_MASTER_SKILL_USED → CombatRenderer (update MS counts)
  COMBAT_RESULTS     → CombatScreen (process victory/defeat/retreat)
```

---

## State Flow

```
GameState Shape:

player {
  currentMaxFloor, highestClearedFloor,
  totalGold, totalGems, totalSummons,
  totalHeroesLost, totalFloorsAttempted,
  playTime, pity4Star, pity5Star
}
roster:          HeroInstance[]
currentParty:    string[] (hero UIDs)
currentFloor:    number
maxClearedFloor: number
combatState:     { floorId, status } | null
memorial:        MemorialEntry[]
unlockedFloors:  number[]
settings:        { animationSpeed, showDamageNumbers }
lastSave:        timestamp

GameState Update Boundaries:

  Title  ── New Game → reset()
  Hub    ── Summon   → player.totalGold--, roster.push(hero), pity++
  Hub    ── Summon   → player.totalGems--, roster.push(hero)×11, pity++
  Combat ── Start    → combatState = { floorId, status }, totalFloorsAttempted++
  Combat ── Victory  → gold/gems/exp applied, maxClearedFloor++, unlockedFloors++,
                        roster[].totalFloorsCleared++, roster[].level++,
                        combatState = null
  Combat ── Defeat   → roster[].isAlive = false, roster[].deathFloor,
                        memorial.push(), totalHeroesLost++,
                        currentParty cleaned, combatState = null
  Combat ── Retreat  → combatState = null
```

---

## Screen Navigation Map

```
Title ──[Continue/New Game]──▶ Hub ──[Tower]──▶ TowerSelect
                                        │
                              TowerSelect ──[tap floor]──▶ PartySelect
                                        │
                              PartySelect ──[Enter Combat]──▶ Combat
                                        │
                              Combat ──[Victory]──▶ Victory ──[Next Floor]──▶ TowerSelect
                              Combat ──[Defeat]──▶ Defeat  ──[Continue]──▶ Hub
                              Combat ──[Retreat]──▶ Hub
                              Hub ──[Roster]──▶ Roster ──[back]──▶ Hub
                              Hub ──[Summon]──▶ Summon ──[back]──▶ Hub
                              Hub ──[Settings]──▶ Settings ──[back]──▶ Hub
```

All screen communication flows through `navigation.goTo(name, params)` and `navigation.getParams()`. No screen imports another screen.
