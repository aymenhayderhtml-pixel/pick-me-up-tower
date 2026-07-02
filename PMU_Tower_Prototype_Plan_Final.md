# Pick Me Up, Infinite Gacha — Tower Prototype
## Complete Planning Document (Final — Locked for Implementation)
### Version 1.1 — Ready for Build

---

## Table of Contents

1. [Design Pillars](#1-design-pillars)
2. [Balancing Philosophy](#2-balancing-philosophy)
3. [Project Vision & Scope](#3-project-vision--scope)
4. [Core Gameplay Loop](#4-core-gameplay-loop)
5. [System Architecture](#5-system-architecture)
6. [Screen Flow](#6-screen-flow)
7. [Data Model](#7-data-model)
8. [Combat Design](#8-combat-design)
9. [Tower Design](#9-tower-design)
10. [UI/UX Blueprint](#10-uiux-blueprint)
11. [Design System](#11-design-system)
12. [Combat Feel](#12-combat-feel)
13. [Hero Identity](#13-hero-identity)
14. [Scalability Review](#14-scalability-review)
15. [State Management](#15-state-management)
16. [Content Pipeline](#16-content-pipeline)
17. [Performance Budget](#17-performance-budget)
18. [Risk Assessment](#18-risk-assessment)
19. [Development Roadmap](#19-development-roadmap)
20. [Milestones](#20-milestones)
21. [Future Roadmap Appendix](#21-future-roadmap-appendix)

---

## 1. Design Pillars

These five principles guide every design decision. If a feature or system does not serve at least one pillar, it is out of scope.

### Pillar 1: Permadeath Is the Point
Every design decision must reinforce the emotional weight of losing a hero. The UI should make death feel tragic. The systems should make survival feel earned. The player should care about individual heroes, not just numbers.

- Death is permanent, visible, and emotionally resonant.
- Memorial exists. Heroes have history.
- The player feels the loss, not just the inconvenience.

### Pillar 2: Watch, Don't Click
Combat is idle auto-battle. The player is a spectator with limited intervention. The joy comes from watching heroes fight, not from micromanaging them. Every animation, every hit, every death should be satisfying to watch.

- Combat runs automatically.
- Player input is limited to Master Skills (rare, impactful).
- Visual feedback is the primary reward loop.

### Pillar 3: One Screen, One Purpose
Every screen does exactly one thing. No screen tries to be a dashboard. No screen buries the primary action under secondary clutter. The player always knows where they are and what to do next.

- Title → Start the game.
- Hub → Choose where to go.
- Tower Select → Pick a floor.
- Party Select → Build a team.
- Combat → Watch the fight.
- Victory/Defeat → See what happened.
- Roster → Manage heroes.
- Summon → Get new heroes.

### Pillar 4: Data-Driven, Not Code-Driven
Balance, content, and progression are controlled by JSON configuration files. Adding a new hero, enemy, or floor should not require touching JavaScript. The engine reads data; the data defines the game.

- Hero templates = JSON.
- Enemy templates = JSON.
- Floor configs = JSON.
- Skill definitions = JSON.
- Drop tables = JSON.

### Pillar 5: Mobile-First, Desktop-Second
The prototype must feel like a native mobile game first. Touch targets are large. Gestures are intuitive. Text is readable at arm's length. Desktop enhancements are additive, not required.

- Base width: 375px.
- Touch targets: 44×44px minimum.
- All interactions work with one thumb.
- Desktop gets hover tooltips and keyboard shortcuts as bonuses.

---

## 2. Balancing Philosophy

### 2.1 Difficulty Curve

The tower is designed as a **staircase, not a wall**. Early floors teach. Mid floors challenge. Late floors punish mistakes.

```
Floors 1-5:    Tutorial. Very easy. Introduce mechanics.
Floors 6-10:   Gentle ramp. First boss at 5 teaches the pattern.
Floors 11-15:  Normal difficulty. Requires decent party.
Floors 16-20:  Hard. Requires good party + strategy.
Floors 21-25:  Very Hard. Requires excellent party + luck.
Floors 26-30:  Brutal. High chance of permadeath. End of prototype content.
```

**Key Rule:** Every floor should be clearable with the average party a player has at that point. No floor requires grinding more than 3-5 attempts.

### 2.2 Hero Mortality

**Permadeath is not random punishment.** It is the consequence of pushing too hard, too fast, or ignoring the danger signs.

- **Safe play:** Replay cleared floors for reduced rewards. No risk.
- **Risk play:** Push 2-3 floors above your power level. Higher rewards, but death is possible.
- **Suicide play:** Enter a floor with red "danger" warning. High chance of total party wipe.

**Death Rate Target:**
- Average player loses 1-2 heroes by floor 15.
- Average player loses 3-5 heroes by floor 25.
- Total party wipe should happen at least once before floor 30 (forces adaptation).

### 2.3 Progression Speed

**Target Session Lengths:**
- **First session:** 15-20 minutes. Summon first heroes, clear floors 1-5, learn the loop.
- **Short session:** 5-10 minutes. Clear 1-2 floors, manage roster.
- **Medium session:** 20-30 minutes. Push for a boss, recover from losses.
- **Long session:** 45-60 minutes. Attempt floors 20-30, multiple combats, roster rebuilds.

**Progression Target:**
- Casual player reaches floor 15 in ~2 hours.
- Dedicated player reaches floor 25 in ~4 hours.
- Expert player reaches floor 30 in ~6 hours.

### 2.4 Rarity Value

**Rarity must feel meaningful, not just bigger numbers.**

| Rarity | Feel | Power Level | Survival Impact |
|--------|------|-------------|-----------------|
| 1★ | Cannon fodder. Disposable. | 1.0× base | Dies easily, but cheap to replace |
| 2★ | Reliable grunt. | 1.3× base | Can survive normal floors if protected |
| 3★ | Core team member. | 1.7× base | Expected to survive most floors |
| 4★ | Star player. | 2.3× base | Can carry a weak party |
| 5★ | Legend. Irreplaceable. | 3.0× base | Losing one is devastating |

**Summon Rates (Standard Gacha):**
- 1★: 50%
- 2★: 30%
- 3★: 15%
- 4★: 4%
- 5★: 1%

**Pity System:** Every 50 summons without a 4★ or 5★ guarantees a 4★. Every 100 summons guarantees a 5★. Resets on hit.

**Rarity and Permadeath:**
- Losing a 1★ is annoying. Losing a 5★ is heartbreaking.
- The prototype should make the player feel this difference.
- Memorial highlights rarity with color and stars.

### 2.5 Currency Economy

**Gold (Common):**
- Earned from every floor clear.
- Used for standard summons (100 Gold per summon).
- Early game: abundant. Late game: tight.
- Target: player can afford 1 summon every 2-3 floors.

**Gems (Premium):**
- Earned from boss floors, first clears, hidden objectives.
- Used for multi-summons (300 Gems for 10+1 summon).
- Rare. Every gem feels valuable.
- Target: player earns ~50 Gems per hour of play.

**Economy Health Check:**
- Player should never be completely broke (always some Gold from replays).
- Player should always want more Gems (scarcity creates desire).
- No paywall. Everything is earnable through play.

---

## 3. Project Vision & Scope

### 3.1 What Experience Are We Recreating?

We are building a **Tower Climbing prototype** that captures the core tension of *Pick Me Up, Infinite Gacha*: the dread of **permadeath**, the thrill of **idle auto-battle**, and the strategic weight of **party composition**. The player is the "Master" watching their summoned heroes fight automatically floor by floor, knowing that if a hero dies, they are gone forever.

The emotional arc we want:
- **Anticipation:** Forming a party, checking stats, wondering if this team can survive.
- **Helplessness:** Watching the auto-battle unfold, unable to directly control heroes but able to use "Master Skills" (interventions).
- **Consequence:** Losing a hero permanently and having to summon a replacement, potentially derailing progress.
- **Triumph:** Clearing a difficult floor after multiple attempts, especially a boss floor (every 5th floor).

### 3.2 Scope

**In Scope (Prototype):**
- Hero summoning (gacha) with rarity tiers (1★ to 5★)
- Hero roster management and party formation (5 heroes)
- **30 handcrafted floors** (Floors 1-30) with architecture ready for 100+
- Idle auto-battle system with visible combat
- Permadeath system with memorial/loss confirmation
- Floor clear rewards (Gold, Gems, materials)
- Save/load system via `localStorage` (single slot, basic checksum)
- Master intervention skills (limited use per battle)
- Boss floors every 5 floors with difficulty spikes
- Floor objectives and sub-quests (hidden conditions)
- 10 hero templates, 8 enemy templates, 10 skill templates

**Explicitly Out of Scope (Prototype):**
- Base building / Waiting Room facilities
- Multi-party system (only Party 1)
- Equipment crafting and modification
- Skill learning/training systems
- Airship and exploration mechanics
- PvP or multiplayer
- Real-money purchases
- Story/narrative content
- Sound effects and music
- Complex AI behavior trees
- Automatic device quality scaling (architecture ready, not implemented)
- Cloud saves / server sync (architecture ready, not implemented)
- Multiple save slots (architecture ready, single slot for prototype)
- Advanced save redundancy (export/import is the backup)
- Procedural floor generation beyond 30 (architecture ready, data-driven)
- Equipment, artifacts, relics, guilds, seasons (see Future Roadmap)

---

## 4. Core Gameplay Loop

```
┌─────────────────────────────────────────────────────────────┐
│  START: Player enters Tower Hub                             │
│  ↓                                                          │
│  SELECT FLOOR → View floor info, recommended power,         │
│                 clear conditions, rewards                   │
│  ↓                                                          │
│  FORM PARTY → Choose 5 heroes from roster                   │
│               (or use previous party)                         │
│  ↓                                                          │
│  ENTER COMBAT → Idle auto-battle begins                     │
│                 Heroes auto-attack, use skills                │
│                 Player can use Master Skills (limited)      │
│  ↓                                                          │
│  COMBAT RESOLVES → Victory: Floor cleared, rewards given    │
│                    Defeat: Heroes who died are PERMANENTLY    │
│                            removed from roster              │
│  ↓                                                          │
│  RETURN TO HUB → Spend rewards on summons, manage roster    │
│  ↓                                                          │
│  REPEAT → Climb higher floors                               │
└─────────────────────────────────────────────────────────────┘
```

### 4.1 Player Flow Detail

**Step 1: Tower Hub**
- Player sees their current max cleared floor
- List of available floors (up to current + 1)
- Each floor shows: recommended power, clear conditions, reward preview
- Boss floors (every 5) are visually distinct and locked until previous floor cleared

**Step 2: Party Formation**
- Tap-to-select heroes into 5 slots
- Slots have roles: Frontline (2), Midline (2), Backline (1)
- Display party total power vs. floor recommended power
- Show elemental affinities and skill coverage

**Step 3: Combat Entry**
- Transition animation to combat arena
- Brief countdown
- Battle begins automatically

**Step 4: Idle Auto-Battle**
- Heroes and enemies act on cooldown-based initiative
- Visual queue showing who acts next
- Damage numbers, HP bars, skill animations
- Player can click Master Skills (heal, buff, emergency retreat)
- Speed toggle: 1x, 2x, 3x

**Step 5: Resolution**
- **Victory:** Loot screen, hero XP gain, any level-ups, return to hub
- **Defeat:** Which heroes died is shown. Confirm permanent deletion. Return to hub with remaining survivors.

---

## 5. System Architecture

### 5.1 Modular Systems

| System | Responsibility | Communication |
|--------|---------------|---------------|
| **GameState** | Central state container, save/load, currency, current floor, roster | All systems read/write through this |
| **HeroSystem** | Hero creation, stat generation, level-up, death (permadeath), roster operations | Reads config from DataSystem, writes to GameState |
| **PartySystem** | Party formation, role assignment, party power calculation, validation | Reads from HeroSystem, writes to GameState |
| **TowerSystem** | Floor data, difficulty scaling, unlock logic, boss detection, reward generation | Reads from DataSystem, writes to GameState |
| **CombatSystem** | Battle engine, turn queue, damage calc, skill execution, victory/defeat check | Reads Party + Tower data, writes results to HeroSystem + GameState |
| **RewardSystem** | Reward distribution, currency updates, material drops | Called by CombatSystem on victory |
| **SaveSystem** | localStorage serialization, versioning, basic checksum | Triggered by any state change |
| **UISystem** | Screen rendering, transitions, modals, tooltips, responsive layout | Reads GameState, dispatches actions |
| **AnimationSystem** | Combat animations, damage numbers, screen shakes, transitions | Triggered by CombatSystem events |
| **DataSystem** | Static game data: hero templates, enemy templates, floor configs, skill definitions, drop tables | Read-only, loaded at startup |
| **MasterSkillSystem** | Master intervention abilities, uses, cost, effects | Consumes GameState resources, affects CombatSystem |

### 5.2 System Communication Pattern

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   UISystem   │────▶│  GameState   │◀────│  SaveSystem  │
│  (renders)   │◀────│ (single source│     │ (persists)   │
└──────────────┘     │   of truth)  │     └──────────────┘
                     └──────┬───────┘
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
   ┌─────────┐      ┌──────────┐      ┌──────────┐
   │  Hero   │      │  Party   │      │  Tower   │
   │ System  │      │  System  │      │  System  │
   └────┬────┘      └────┬─────┘      └────┬─────┘
        │                │                 │
        └────────────────┼─────────────────┘
                         ▼
                  ┌────────────┐
                  │  Combat    │
                  │  System    │
                  └─────┬──────┘
                        ▼
                  ┌────────────┐
                  │  Reward    │
                  │  System    │
                  └────────────┘
```

**Pattern:** GameState is the single source of truth. Systems are functional modules that receive state, compute, and return new state. No system talks directly to another — all communication goes through GameState.

---

## 6. Screen Flow

### 6.1 Screen List

| Screen | Purpose | Navigation |
|--------|---------|------------|
| **Title Screen** | Game logo, "Continue" / "New Game", load save or start fresh | → Hub |
| **Tower Hub** | Main navigation hub. Shows current floor, roster summary, currency. Buttons: Enter Tower, Manage Roster, Summon, Settings | → Tower Select, Roster, Summon, Settings |
| **Tower Select** | Floor list/map. Shows locked/unlocked floors, boss indicators, recommended power, clear status. | → Hub, Party Select |
| **Party Select** | Form party for selected floor. 5 slots with role indicators. Show power comparison. | → Tower Select, Combat |
| **Combat** | Auto-battle arena. Visual initiative queue, HP bars, damage numbers, Master Skill buttons, speed toggle. | → Victory Screen or Defeat Screen |
| **Victory Screen** | Rewards, hero XP/level-ups, time taken, stats. "Next Floor" or "Return to Hub" | → Tower Select or Hub |
| **Defeat Screen** | Which heroes died (permadeath warning), remaining survivors, option to retry or return | → Party Select (retry) or Hub |
| **Roster** | View all owned heroes. Sort/filter by rarity, level, element. Inspect individual hero stats/skills. | → Hub, Party Select |
| **Summon** | Gacha summon interface. Single summon (Gold) or Multi summon (Gems). Rarity animation. | → Hub |
| **Settings** | Save management, reset data, animation speed default | → Hub |

### 6.2 Navigation Map

```
                    ┌─────────────┐
                    │    Title    │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
              ┌───▶│  Tower Hub  │◀───┐
              │    └──────┬──────┘    │
              │           │           │
              │     ┌─────┴─────┐     │
              │     ▼           ▼     │
              │  ┌──────┐   ┌──────┐  │
              │  │Summon│   │Roster│  │
              │  └──┬───┘   └──┬───┘  │
              │     └──────────┘      │
              │           │           │
              │           ▼           │
              │    ┌─────────────┐    │
              └───▶│Tower Select │────┘
                   └──────┬──────┘
                          │
                          ▼
                   ┌─────────────┐
                   │ Party Select│
                   └──────┬──────┘
                          │
                          ▼
                   ┌─────────────┐
                   │   Combat    │
                   └──────┬──────┘
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
        ┌──────────┐           ┌──────────┐
        │ Victory  │           │ Defeat   │
        │ Screen   │           │ Screen   │
        └────┬─────┘           └────┬─────┘
             │                      │
             └──────────┬───────────┘
                        │
                        ▼
                   ┌─────────────┐
                   │  Tower Hub  │
                   └─────────────┘
```

---

## 7. Data Model

### 7.1 Design Philosophy

**Data-driven over hardcoded.** All game balance (stats, drop rates, floor difficulty) lives in JSON configuration files. The code reads these configs and applies them. This allows tuning without touching logic.

### 7.2 Data Structures

```javascript
// ==================== HERO DATA ====================

// Hero Template (from DataSystem - static)
HeroTemplate {
  id: string,           // "warrior_001"
  name: string,         // "Iron Vanguard"
  rarity: number,       // 1-5 (stars)
  baseStats: {
    hp: number,
    atk: number,
    def: number,
    spd: number
  },
  growthStats: {        // Per level
    hp: number,
    atk: number,
    def: number,
    spd: number
  },
  element: string,      // "fire", "water", "wind", "earth", "light", "dark"
  role: string,         // "tank", "dps", "support", "healer"
  class: string,        // "Warrior", "Mage", "Rogue", "Cleric", "Ranger", "Knight"
  faction: string,      // "Iron Legion", "Shadow Guild", "Celestial Order", "Mercenary"
  skills: [SkillRef],   // References to skill templates
  personality: string, // "Brave", "Cunning", "Stoic", "Cheerful", "Brooding"
  combatStyle: string, // "Aggressive", "Defensive", "Balanced", "Supportive"
  portraitTheme: string // CSS theme key for generated portrait
}

// Owned Hero Instance (in GameState - dynamic)
HeroInstance {
  uid: string,          // Unique instance ID
  templateId: string,   // Links to HeroTemplate
  name: string,         // Generated or template name
  level: number,        // 1-100
  currentHp: number,    // For combat
  maxHp: number,        // Calculated from stats
  stats: {
    hp: number,
    atk: number,
    def: number,
    spd: number
  },
  skills: [SkillInstance],
  exp: number,          // Current XP toward next level
  expToLevel: number,   // XP required
  isAlive: boolean,     // Permadeath flag
  totalFloorsCleared: number,
  kills: number,
  summonDate: timestamp,
  deathFloor: number    // 0 if alive
}

// ==================== ENEMY DATA ====================
EnemyTemplate {
  id: string,
  name: string,
  level: number,
  stats: {
    hp: number,
    atk: number,
    def: number,
    spd: number
  },
  element: string,
  skills: [SkillRef],
  isBoss: boolean,
  floorRange: [min, max]
}

// ==================== FLOOR DATA ====================
FloorConfig {
  id: number,           // Floor number (1-30 for prototype)
  name: string,         // "Floor 1: The Entrance"
  type: string,         // "normal", "boss"
  enemies: [
    { templateId: string, count: number }
  ],
  bossEnemy: string,    // Template ID (if boss floor)
  clearConditions: {
    killAll: boolean,
    surviveTurns: number,  // 0 = no limit
    defeatBoss: boolean
  },
  recommendedPower: number,
  difficultyMultiplier: number,
  rewards: RewardConfig,
  hiddenObjective: {
    description: string,
    reward: RewardConfig
  }
}

// ==================== SKILL DATA ====================
SkillTemplate {
  id: string,
  name: string,
  description: string,
  type: string,         // "active", "passive", "ultimate"
  targetType: string,   // "self", "single", "all", "frontline", "backline"
  damageType: string,   // "physical", "magical", "true"
  powerScale: number,   // % of ATK or DEF
  cooldown: number,     // Turns
  effects: [Effect],
  animationKey: string
}

// ==================== REWARD DATA ====================
RewardConfig {
  gold: number,
  gems: number,
  exp: number,          // Per surviving hero
  materials: [{ id: string, chance: number, min: number, max: number }]
}

// ==================== PLAYER PROGRESS ====================
PlayerProgress {
  currentMaxFloor: number,
  highestClearedFloor: number,
  totalGold: number,
  totalGems: number,
  totalSummons: number,
  totalHeroesLost: number,
  totalFloorsAttempted: number,
  playTime: number
}

// ==================== SAVE DATA ====================
SaveData {
  version: string,      // "1.0"
  timestamp: number,
  checksum: string,     // Simple hash for corruption detection
  player: PlayerProgress,
  roster: [HeroInstance],
  currentParty: [string],  // Hero UIDs
  unlockedFloors: [number],
  settings: {
    animationSpeed: number,
    showDamageNumbers: boolean
  }
}
```

### 7.3 Configuration Files (DataSystem)

```
data/
  heroTemplates.json      // 10 summonable hero templates
  enemyTemplates.json     // 8 enemy templates
  floorConfigs.json       // 30 floor configurations (1-30)
  skillTemplates.json     // 10 skill definitions
  dropTables.json         // Reward scaling
  gachaRates.json         // Summon probabilities by rarity
```

---

## 8. Combat Design

### 8.1 Combat Style: Idle Auto-Battle

Inspired by *Pick Me Up*'s description: "Heroes automatically fight in combat and learn skills on their own." The player watches and intervenes with Master Skills, but heroes act independently.

### 8.2 Combat Flow

```
1. INITIATIVE QUEUE
   - All combatants (heroes + enemies) added to queue
   - Order determined by SPD stat + random variance (±10%)
   - Visual timeline shows who acts next

2. COMBATANT TURN
   - When cooldown reaches 0, combatant acts
   - AI selects target and action automatically
   - Action executes with animation
   - Cooldown reset based on action type + SPD
   - Return to queue

3. MASTER INTERVENTION (Player Input)
   - Heal: Restore 30% HP to lowest HP hero (3 uses)
   - Buff: +50% ATK for 3 turns to all heroes (2 uses)
   - Emergency Retreat: Flee battle, no rewards, heroes survive (1 use)
   - Each has cast animation

4. RESOLUTION
   - All enemies dead → Victory
   - All heroes dead → Defeat (permadeath triggers)
   - Survive X turns condition met → Victory
   - Retreat used → Neutral escape
```

### 8.3 Targeting Logic

| Role | Priority Target |
|------|----------------|
| Tank | Frontline enemies, highest threat |
| DPS | Lowest HP enemy, elemental weakness |
| Support | Buff allies, debuff strongest enemy |
| Healer | Lowest HP ally |

### 8.4 Damage Calculation

```
Damage = (Attacker.ATK * SkillPowerScale) - (Target.DEF * 0.5)
Damage *= ElementalMultiplier    // Fire>Wind>Earth>Water>Fire, Light<>Dark
Damage *= RandomVariance(0.9, 1.1)  // ±10%
Damage = max(1, Damage)

Crit Chance = 5% + (SPD * 0.1%)
Crit Damage = Damage * 1.5

If target HP <= 0: target dies, removed from queue
```

### 8.5 Skill System

- **Basic Attack:** No cooldown, low damage
- **Active Skill:** 2-4 turn cooldown, moderate damage/effect
- **Ultimate Skill:** 5-8 turn cooldown, high damage or party-wide buff
- **Passive:** Always active (stat boosts, regeneration, counter-attack)

### 8.6 Victory / Defeat Conditions

**Victory:**
- Kill all enemies (standard)
- Survive X turns (survival floors)
- Defeat boss (boss floors)
- Hidden objective completed (bonus reward)

**Defeat:**
- All heroes reach 0 HP
- Retreat not used in time

**Permadeath on Defeat:**
- Heroes with 0 HP are flagged `isAlive: false`
- Removed from `roster` array permanently
- Added to `memorial` log
- If all 5 died, player must summon new heroes from scratch

---

## 9. Tower Design

### 9.1 Floor Progression (30 Handcrafted Floors)

- **30 floors total** for the prototype (architecture supports 100+)
- **Normal floors (1-4, 6-9, etc.):** Standard enemy groups, kill all to clear
- **Boss floors (every 5):** Single powerful boss + minions, defeat boss to clear
- **Event floors (random):** Special conditions, bonus rewards

### 9.2 Difficulty Scaling (30 Floors)

```
Floor 1-5:    Base difficulty × 1.0    (Tutorial phase)
Floor 6-10:   Base difficulty × 1.5
Floor 11-15:  Base difficulty × 2.2   (First major spike)
Floor 16-20:  Base difficulty × 3.0
Floor 21-25:  Base difficulty × 4.5   (Mid-game wall)
Floor 26-30:  Base difficulty × 6.5   (Endgame challenge)
```

**Boss floors:** Additional × 1.5 multiplier on top of floor range.

### 9.3 Rewards

**Normal Floor Rewards:**
- Gold: 100 × floor number
- EXP: 50 × floor number per surviving hero
- Small chance of Gems (5-10)

**Boss Floor Rewards:**
- Gold: 300 × floor number
- EXP: 150 × floor number per surviving hero
- Gems: 20-50 guaranteed
- Material drops for future systems (placeholder)

**First Clear Bonus:**
- × 2 all rewards
- Guaranteed Gem bonus
- Unlock next floor range

### 9.4 Unlock Logic

- Floor 1 unlocked by default
- Clear floor N to unlock floor N+1
- Boss floors must be cleared to progress past them
- Can replay any cleared floor for reduced rewards (50%)
- "Recommended Power" warning if party power < 80% of floor power

### 9.5 Floor Objectives (Hidden)

Some floors have unstated objectives that grant bonus rewards:
- Clear without using Master Skills
- Clear in under X turns
- No hero drops below 50% HP
- Defeat a specific enemy first

---

## 10. UI/UX Blueprint

### 10.1 Layout Hierarchy (Per Screen)

Every screen follows a consistent **Z-layered architecture**:

```
Z-Index Map:
├── 0: Background Layer (gradient, pattern)
├── 10: Base Content Layer (scrollable main content)
├── 20: Floating Elements Layer (sticky headers, bottom bars)
├── 30: Modal Overlay Layer (popups, dialogs)
├── 40: Toast/Notification Layer (brief messages)
├── 50: Loading/Transition Layer (full-screen overlays)
└── 60: Critical Alert Layer (permadeath confirmation, errors)
```

**Screen-Specific Layouts:**

| Screen | Layout Pattern | Key Zones |
|--------|---------------|-----------|
| **Title** | Centered vertical stack | Logo (40%), Menu (40%), Version (10%), Footer (10%) |
| **Hub** | Dashboard grid | Currency bar (top), Quick actions (mid), Navigation (bottom) |
| **Tower Select** | Vertical scroll list + sticky header | Floor map (70%), Party preview (20%), Actions (10%) |
| **Party Select** | Split view | Hero pool (left 60%), Party slots (right 40%) |
| **Combat** | Full-screen immersive | Initiative queue (top 8%), Battlefield (center 70%), Controls (bottom 22%) |
| **Victory** | Layered reveal | Results (center), Rewards (bottom), Actions (bottom fixed) |
| **Defeat** | Centered dramatic | Memorial (center), Survivors (bottom), Actions (bottom fixed) |
| **Roster** | Filterable grid | Filters (top 10%), Grid (80%), FAB (floating) |
| **Summon** | Centered stage | Gacha machine (center 60%), Currency (top), History (bottom) |
| **Settings** | Form list | Grouped settings with toggle/slider inputs |

### 10.2 Visual Priority of Information

**Priority Tiers (F-Pattern + Z-Pattern hybrid):**

```
Tier 1 (Immediate): Currency, HP bars, Current Floor, Party Power
  → Always visible, high contrast, largest text

Tier 2 (Contextual): Selected hero stats, Floor difficulty, Rewards
  → Visible in current context, medium size

Tier 3 (Secondary): Skill descriptions, Enemy details, History
  → Accessible via tap/click, smaller text

Tier 4 (Tertiary): Flavor text, version numbers, debug info
  → Collapsed or hidden behind "More" buttons
```

**Combat-Specific Priority:**
1. Hero HP bars (left side, always visible)
2. Enemy HP bars (right side, always visible)
3. Current actor highlight (center pulse)
4. Damage numbers (transient, above targets)
5. Initiative queue (top, upcoming turns)
6. Master skills (bottom, player input)
7. Battle log (collapsible, bottom-right)

### 10.3 Navigation Philosophy

**Three-Layer Navigation:**

```
Primary Navigation (Persistent):
  Bottom tab bar (mobile) / Left sidebar (desktop)
  Icons + labels, 4-5 items max
  Always visible except during combat

Secondary Navigation (Contextual):
  Top bar with back button + screen title + action buttons
  Changes per screen

Tertiary Navigation (In-content):
  Tabs, filters, sort buttons within screen content
  Swipeable on mobile
```

**Navigation Rules:**
- **No dead ends:** Every screen has a visible back/close action
- **Context preservation:** Returning to a screen restores previous scroll position and selections
- **Combat lock:** During combat, only Pause and Master Skills are accessible. No accidental navigation.
- **Gesture support:** Swipe left/right between Hub/Roster/Summon. Swipe down to dismiss modals.

### 10.4 Empty States

| Context | Empty State Design | CTA |
|---------|-------------------|-----|
| **Roster (no heroes)** | Silhouette party with "No heroes summoned yet" | "Summon Your First Hero" → Summon screen |
| **Party Select (no heroes)** | 5 empty slots with dashed borders | "Go to Roster" button |
| **Tower Select (all locked)** | Locked tower with chain graphics | "Clear Previous Floor" (disabled if not possible) |
| **Combat (no party)** | Cannot happen (gated at Party Select) | — |
| **Summon history (empty)** | "No summons yet" with sparkles | — |
| **Memorial (no deaths)** | "No heroes lost yet. Keep them safe." | — |
| **Floor rewards (first visit)** | "Clear this floor to see rewards" | — |

### 10.5 Loading States

| Type | Visual | Duration | Interaction |
|------|--------|----------|-------------|
| **Initial Load** | Full-screen logo + progress bar | 1-3s | None |
| **Screen Transition** | Fade overlay | 200-300ms | None |
| **Data Fetch** | Skeleton screens in content area | 200-500ms | None |
| **Combat Start** | "Entering Floor N" with party march animation | 1.5s | None |
| **Summon Pull** | Gacha machine animation | 2-3s | Tap to skip after 1s |
| **Save Operation** | Subtle spinner in top-right corner | 100-300ms | Non-blocking |
| **Combat Resolution** | Slow-motion victory/defeat buildup | 2-3s | None |

### 10.6 Error States

| Error Type | Display | Recovery |
|------------|---------|----------|
| **Save corruption** | Modal: "Save data corrupted. Reset or attempt recovery?" | Reset to new game, or attempt recovery with fallback |
| **localStorage full** | Toast: "Storage full. Export save to continue." | Export + clear + reload |
| **Invalid party** | Inline: "Party needs at least 1 hero" + "Get More" (disabled) | Auto-focus missing slot |
| **Insufficient currency** | Inline: "Not enough Gold" + "Get More" (disabled) | Dismiss or go earn |
| **Combat error** | "Something went wrong in combat. Returning to hub." | Auto-return, preserve state before combat |
| **Data load failure** | "Failed to load game data. Check connection." | Retry button |

### 10.7 Confirmation Flows

**Three-Tier Confirmation System:**

```
Tier 1 — No Confirmation (Instant Action):
  - Switch screens
  - Sort/filter roster
  - Change settings (non-destructive)
  - Use basic Master Skill (heal with charges remaining)

Tier 2 — Inline Confirmation (Reversible):
  - Remove hero from party (undo button appears for 3s)
  - Spend currency on summon (show cost, confirm inline)
  - Retreat from combat ("Are you sure?" inline with countdown)

Tier 3 — Modal Confirmation (Irreversible / Consequential):
  - Permadeath confirmation: "[Hero Name] has fallen. They are gone forever."
    → Requires explicit "I understand" checkbox + confirm button
  - Reset save data: "All progress will be lost."
    → Type "RESET" to confirm
```

**Permadeath Flow (Critical):**
```
1. Defeat detected
2. Screen darkens, red pulse
3. Show fallen heroes with their stats and portrait grayed out
4. "These heroes are lost forever."
5. [ ] Checkbox: "I understand they cannot be recovered."
6. [Continue] button (disabled until checkbox checked)
7. Heroes removed from roster, added to memorial
8. Return to Hub
```

### 10.8 Accessibility Considerations

| Feature | Implementation |
|---------|---------------|
| **Color contrast** | All text meets WCAG AA (4.5:1 minimum). UI elements 3:1. |
| **Color independence** | Rarity indicated by stars AND color, not color alone. |
| **Font sizing** | Base 16px, all sizes in rem. Browser zoom works perfectly. |
| **Touch targets** | Minimum 44×44px for all interactive elements. |
| **Focus states** | Visible focus rings on all keyboard-navigable elements. |
| **Screen reader** | Semantic HTML, ARIA labels on all icons, `aria-live` for combat updates. |
| **Reduced motion** | `@media (prefers-reduced-motion)` disables shake, slow-mo, and heavy animations. |
| **Keyboard nav** | Tab order logical, Enter/Space to activate, Escape to close modals. |
| **Alt text** | All portraits have descriptive alt text ("5-star Fire Warrior, Level 42"). |
| **Combat accessibility** | Screen reader announces turns, damage, and critical events. |

### 10.9 Mobile-First Interaction Patterns

**Touch-First Design:**
- **Tap:** Select, activate, confirm
- **Long press:** Inspect hero details (instead of hover)
- **Swipe:** Dismiss modals, switch tabs, scroll lists
- **Pinch:** Zoom on hero detail view (portrait)
- **Drag:** Reorder party slots (drag handle on each slot)

**Mobile-Specific Patterns:**
- **Bottom sheet:** Roster filters, skill details, reward breakdowns
- **Floating Action Button (FAB):** "Summon" on Hub, "Add Hero" on Roster
- **Pull-to-refresh:** Roster, summon history (reload data)
- **Haptic feedback:** On summon rare pull, critical hit, permadeath (via Vibration API if available)
- **Safe areas:** Respect `env(safe-area-inset-*)` for notched devices

**Desktop Enhancements:**
- **Hover:** Tooltips on stats, skill previews
- **Right-click:** Context menu on heroes (inspect, add to party, lock)
- **Keyboard shortcuts:** 1-5 for Master Skills, Space for pause, ESC for back
- **Mouse drag:** Reorder party slots

### 10.10 Animation Philosophy & Motion Language

**Core Principles:**
1. **Purposeful motion:** Every animation communicates state change. No decoration-only motion.
2. **Physical feel:** Elements have weight, momentum, and easing.
3. **Speed hierarchy:** Important events are slower; routine transitions are fast.
4. **Directional consistency:** Enter from bottom, exit to top. Combat actions move toward target.

**Motion Language:**

```
Entrance:   translateY(20px) + opacity(0→1)  | 300ms | ease-out
Exit:       translateY(-10px) + opacity(1→0)  | 200ms | ease-in
Selection:  scale(1.05) + box-shadow glow      | 150ms | ease-out
Damage:     translateX(shake) + flash red     | 400ms | elastic
Heal:       translateY(-5px) + flash green    | 300ms | ease-out
Death:      scale(1→0.8) + grayscale + fade    | 1000ms | ease-in-out
Victory:    scale(1.1) + gold burst            | 2000ms | ease-out
Summon:     shake → flash → reveal             | 3000ms | custom
```

**Animation Timing Tokens:**
- `instant`: 50ms (micro-interactions)
- `fast`: 150ms (hover, focus)
- `normal`: 300ms (transitions, entrances)
- `slow`: 500ms (important state changes)
- `dramatic`: 1000ms+ (victory, defeat, summon reveal)
- `combat-turn`: 800ms (full turn cycle at 1x speed)

**Performance Rule:**
- Only animate `transform` and `opacity`. Never animate `width`, `height`, `top`, `left`, or `margin`.
- Use `will-change` sparingly, only on actively animating elements.
- Limit concurrent animations to 6 elements maximum.

---

## 11. Design System

### 11.1 Design Tokens

All values are CSS custom properties. No arbitrary values in component CSS.

```css
:root {
  /* ==================== SPACING SCALE ==================== */
  --space-0: 0px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  /* ==================== TYPOGRAPHY SCALE ==================== */
  --font-family-base: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-family-mono: 'JetBrains Mono', 'Fira Code', monospace;
  --font-family-display: 'Cinzel', 'Playfair Display', serif;

  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
  --text-5xl: 3rem;      /* 48px */

  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --font-weight-black: 900;

  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;

  /* ==================== COLOR SYSTEM ==================== */
  --color-bg-void: #050508;
  --color-bg-deep: #0a0a0f;
  --color-bg-base: #12121a;
  --color-bg-surface: #1a1a2e;
  --color-bg-elevated: #242440;
  --color-bg-overlay: rgba(5, 5, 8, 0.85);

  --color-text-primary: #f0f0f5;
  --color-text-secondary: #a0a0b0;
  --color-text-muted: #606070;
  --color-text-inverse: #0a0a0f;

  --color-gold: #ffd700;
  --color-gold-light: #ffec8b;
  --color-gold-dark: #b8860b;
  --color-silver: #c0c0c0;
  --color-silver-light: #e8e8e8;

  --color-success: #4ade80;
  --color-warning: #fbbf24;
  --color-danger: #ef4444;
  --color-info: #60a5fa;
  --color-critical: #dc2626;

  --color-rarity-1: #9ca3af;
  --color-rarity-2: #4ade80;
  --color-rarity-3: #60a5fa;
  --color-rarity-4: #c084fc;
  --color-rarity-5: #ffd700;

  --color-fire: #ef4444;
  --color-water: #3b82f6;
  --color-wind: #22c55e;
  --color-earth: #a16207;
  --color-light: #fbbf24;
  --color-dark: #7c3aed;

  --color-hp-high: #4ade80;
  --color-hp-mid: #fbbf24;
  --color-hp-low: #ef4444;

  /* ==================== BORDER RADIUS ==================== */
  --radius-none: 0;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;

  /* ==================== SHADOWS & ELEVATION ==================== */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.2);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5), 0 4px 6px rgba(0, 0, 0, 0.3);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.6), 0 10px 10px rgba(0, 0, 0, 0.4);
  --shadow-gold: 0 0 20px rgba(255, 215, 0, 0.3), 0 0 40px rgba(255, 215, 0, 0.1);
  --shadow-danger: 0 0 20px rgba(239, 68, 68, 0.3);

  /* ==================== ANIMATION TIMING ==================== */
  --duration-instant: 50ms;
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --duration-dramatic: 1000ms;

  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-elastic: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --ease-dramatic: cubic-bezier(0.87, 0, 0.13, 1);

  /* ==================== ICON SIZING ==================== */
  --icon-xs: 12px;
  --icon-sm: 16px;
  --icon-md: 24px;
  --icon-lg: 32px;
  --icon-xl: 48px;
  --icon-2xl: 64px;
}
```

### 11.2 Component Specifications

**Button Hierarchy:**

```
Primary Button (Gold):
  Background: var(--color-gold)
  Text: var(--color-text-inverse)
  Border-radius: var(--radius-lg)
  Padding: var(--space-3) var(--space-6)
  Font: var(--text-base), var(--font-weight-semibold)
  Shadow: var(--shadow-md)
  Hover: brightness(1.1), translateY(-2px)
  Active: brightness(0.9), translateY(0)
  Disabled: opacity(0.5), cursor(not-allowed)

Secondary Button (Outlined):
  Background: transparent
  Border: 2px solid var(--color-gold)
  Text: var(--color-gold)
  Hover: background rgba(255, 215, 0, 0.1)

Danger Button:
  Background: var(--color-danger)
  Text: white
  Hover: brightness(1.1)

Ghost Button:
  Background: transparent
  Text: var(--color-text-secondary)
  Hover: background var(--color-bg-elevated)

Icon Button:
  Size: 44×44px minimum
  Border-radius: var(--radius-full)
  Background: var(--color-bg-surface)
  Hover: background var(--color-bg-elevated)
```

**Card Variants:**

```
Hero Card (Compact):
  Size: 120×160px (mobile), 140×200px (desktop)
  Background: var(--color-bg-surface)
  Border: 2px solid var(--color-rarity-N)
  Border-radius: var(--radius-lg)
  Shadow: var(--shadow-md)
  Hover: translateY(-4px), shadow-lg
  Selected: ring 3px var(--color-gold), scale(1.05)

Hero Card (Detailed):
  Size: 100% width, auto height
  Layout: Horizontal (portrait left, stats right)
  Background: var(--color-bg-surface)
  Border-left: 4px solid var(--color-rarity-N)

Floor Tile:
  Size: 100% width, 80px height
  Background: var(--color-bg-surface)
  Border-radius: var(--radius-md)
  Locked: opacity(0.5), grayscale, lock icon
  Cleared: gold border, checkmark, reduced opacity
  Current: glow animation, pulse border
  Boss: red accent, skull icon, larger height (100px)

Modal Card:
  Background: var(--color-bg-elevated)
  Border-radius: var(--radius-xl)
  Shadow: var(--shadow-xl)
  Padding: var(--space-6)
  Max-width: 90vw (mobile), 500px (desktop)
  Entrance: scale(0.9→1) + opacity(0→1)
```

**Status Colors:**

```
Success:   var(--color-success)  — Floor cleared, summon obtained, level up
Warning:   var(--color-warning)  — Low HP, resource warning, retreat available
Danger:    var(--color-danger)   — Hero death, defeat, permadeath, error
Info:      var(--color-info)     — Tips, new unlocks, neutral notifications
Critical:  var(--color-critical) — Permadeath confirmation, reset save
```

---

## 12. Combat Feel

### 12.1 Hit Feedback

**On Damage Received:**
- **Screen shake:** 3-5px random displacement, 200ms (intensity scales with damage %)
- **Target flash:** White flash overlay for 50ms, then red tint for 100ms
- **HP bar:** Immediate drop to new value, smooth tween over 300ms
- **Damage number:** Floats up from impact point, scales up then down, fades over 800ms
- **Impact particle:** 3-5 small squares burst from impact point, fade over 300ms
- **Sound placeholder:** Visual "impact lines" radiating from target (CSS-only)

**On Heal Received:**
- **Target glow:** Green pulse ring expanding from target, 400ms
- **HP bar:** Smooth tween up, slightly slower (500ms) to feel "gentle"
- **Heal number:** Floats up, green color, plus sign, gentle curve
- **Particle:** Small green plus signs floating upward

### 12.2 Anticipation Before Attacks

**Attack Wind-up (300ms before damage):**
- Attacker scales to 1.1x ("tensing up")
- Brief red/white flash on attacker
- Target gets subtle highlight (border glow)
- Initiative queue pauses briefly
- For heavy attacks: 500ms wind-up with screen vibration

**Skill Cast Wind-up (500ms):**
- Attacker rises slightly (translateY -10px)
- Elemental color aura surrounds attacker (CSS box-shadow pulse)
- Skill name appears briefly above attacker (300ms)
- For ultimates: 800ms wind-up with dramatic zoom on attacker

### 12.3 Recovery Animations

**After Attack (200ms):**
- Attacker returns to base position (translateY 0, scale 1)
- Brief "recoil" — slight backward movement (5px)
- Return to idle stance

**After Skill (400ms):**
- Elemental aura fades over 300ms
- Attacker breathes (subtle scale 1→1.02→1 loop)
- If skill had movement: return to original position

### 12.4 Critical Hit Effects

**Critical Hit Sequence:**
1. **Wind-up:** 1.2x scale on attacker, dramatic red glow, 400ms
2. **Impact:** Screen shake (8px), target heavy flash, time slows to 0.3x for 300ms
3. **Damage Number:** 1.5x size, gold color, "CRIT" text above number, explosive entrance
4. **Particle Burst:** 8-12 particles in star pattern, gold and red
5. **Screen Effect:** Brief chromatic aberration (red/blue offset) on edges, 200ms
6. **Recovery:** Normal speed resumes, particles fade

### 12.5 Death Effects

**Hero Death:**
1. HP bar flashes red rapidly (3 pulses, 200ms)
2. Portrait desaturates to grayscale over 500ms
3. Portrait scales down to 0.8x
4. Dark vignette overlay on card
5. "DEFEATED" text fades in (red, uppercase)
6. Card slides downward and fades out (800ms)
7. Removed from initiative queue with "whoosh" effect
8. **Screen shake:** Heavy, 500ms
9. **Memorial flash:** Brief ghost image of hero lingers for 1s

**Enemy Death:**
1. Flash white
2. Scale up to 1.2x then "implode" to 0x (600ms)
3. Particle burst (enemy's elemental color)
4. Loot orb appears and floats up (if applicable)
5. Removed from battlefield

### 12.6 Screen Shake

**Trigger Conditions:**

| Event | Intensity | Duration | Pattern |
|-------|-----------|----------|---------|
| Normal hit received | 3px | 150ms | Random X/Y |
| Critical hit received | 8px | 300ms | Random X/Y + rotation |
| Hero death | 12px | 500ms | Vertical emphasis |
| Boss phase change | 15px | 800ms | Sustained rumble |
| Victory | 5px | 1000ms | Gentle pulse |
| Defeat | 10px | 600ms | Heavy rumble |
| Master Skill use | 6px | 200ms | Directional (from caster) |

**Implementation:** CSS `transform: translate()` with random values, never layout-triggering.

### 12.7 Slow Motion Moments

**Slow-Motion Triggers:**
- **Critical hit:** 0.3x speed for 300ms during impact
- **Final blow on boss:** 0.2x speed for 500ms (cinematic finish)
- **Hero death:** 0.5x speed for 400ms (dramatic emphasis)
- **Ultimate skill:** 0.4x speed during wind-up, 1.5x during impact
- **Victory sequence:** 0.5x speed for first second, then normal

**Implementation:** CSS `animation-duration` scaling or JavaScript time dilation on combat tick rate.

### 12.8 Camera Movement

**Virtual Camera (Viewport shifts):**
- **Turn start:** Subtle pan toward active combatant (20px shift)
- **Skill cast:** Zoom to 1.1x on caster, then 1.1x on target (300ms each)
- **Boss entrance:** Zoom out to 0.9x to show full boss, then return
- **Victory:** Slow zoom out to 0.85x, then pan across surviving heroes
- **Defeat:** Zoom in slightly on first fallen hero, then fade

**Implementation:** CSS `transform: scale() translate()` on the battle container. Never actual camera.

### 12.9 Floating Combat Text

**Damage Numbers:**
```
Position: Above target, random X offset (-20 to +20px)
Animation: translateY(0 → -60px), opacity(1 → 0), scale(1 → 0.8)
Duration: 800ms
Easing: ease-out
Colors: Normal = white, Crit = gold, Miss = gray, Resist = blue
Font: var(--font-family-display), bold, 1.5rem (2rem for crit)
Outline: 1px black text-shadow for readability
```

**Status Text:**
```
"POISONED", "BUFFED", "STUNNED"
Position: Center of target
Animation: translateY(0 → -30px), opacity(0 → 1 → 0)
Duration: 1200ms
Color: Match status type (green for poison, blue for buff, yellow for stun)
```

**Combat Log (Collapsible):**
- Bottom-right corner, 200px wide
- Shows last 5 events
- "[Hero] used [Skill] on [Enemy] for [Damage]"
- Fades in/out, auto-scrolls

### 12.10 Battle Pacing

**Speed Tiers:**

| Speed | Turn Duration | Animation Speed | Use Case |
|-------|--------------|-----------------|----------|
| 1x | 1000ms/turn | 100% | First time, boss fights |
| 2x | 500ms/turn | 50% | Normal grinding |
| 3x | 250ms/turn | 25% | Easy floors, farming |
| Auto | Instant resolve | 0% | (Future) Skip watched combat |

**Pacing Rhythm:**
- **Normal floors:** Steady rhythm, no slow-mo
- **Boss floors:** Dramatic pauses at 50% and 25% HP
- **Near-death:** If hero HP < 20%, slight pause before enemy attacks (tension)
- **Victory buildup:** Last enemy death triggers 2s victory sequence
- **Defeat:** Immediate stop, no slow buildup

**Idle Feel:**
- Even at 3x, animations should remain readable
- Never feel like a spreadsheet — always visual feedback
- Heroes "breathe" (subtle idle animation) between turns
- Background has subtle parallax shift based on active side (heroes vs enemies)

---

## 13. Hero Identity

### 13.1 Identity Dimensions

Every hero has the following identity properties, even if some use placeholder values:

```
Hero Identity:
├── Visual
│   ├── Portrait: Generated or placeholder (color-coded by element)
│   ├── Portrait Frame: Rarity-based border style
│   ├── Class Icon: Small badge indicating class
│   └── Element Aura: Subtle glow color on card
│
├── Classification
│   ├── Class: "Warrior", "Mage", "Rogue", "Cleric", "Ranger", "Knight", "Bard", "Paladin", "Assassin", "Warlock"
│   ├── Role: "Tank", "DPS", "Support", "Healer"
│   ├── Rarity: 1-5 stars
│   └── Faction: "Iron Legion", "Shadow Guild", "Celestial Order", "Wild Tribes", "Mercenary"
│
├── Personality (Flavor)
│   ├── Personality Trait: "Brave", "Cunning", "Stoic", "Cheerful", "Brooding", "Loyal"
│   ├── Combat Style: "Aggressive", "Defensive", "Balanced", "Supportive", "Chaotic"
│   └── Quip: Short flavor text for summon/victory/defeat
│
├── Mechanical Identity
│   ├── Signature Skill: Unique skill name + effect
│   ├── Stat Preference: Which stat is highest
│   ├── Element: Fire/Water/Wind/Earth/Light/Dark
│   └── Growth Curve: Early, Linear, or Late bloomer
│
└── History (Generated/Tracked)
    ├── Summon Date
    ├── Floors Cleared Together
    ├── Kills
    ├── Times Retreated
    └── Death Floor (if applicable)
```

### 13.2 Class & Role Matrix

| Class | Role | Description | Signature Skill Pattern |
|-------|------|-------------|------------------------|
| **Warrior** | DPS | Balanced melee fighter | High single-target damage |
| **Knight** | Tank | Heavy armor, protector | Damage reduction / Taunt |
| **Rogue** | DPS | Fast, critical-focused | High crit chance, evasion |
| **Mage** | DPS | Elemental magic | Area damage, elemental burst |
| **Cleric** | Healer | Divine restoration | Party heal, resurrection (future) |
| **Ranger** | DPS | Ranged precision | High accuracy, ignore defense |
| **Bard** | Support | Buffs and debuffs | Party buff, enemy debuff |
| **Paladin** | Tank/Support | Holy warrior | Self-heal + tank |
| **Assassin** | DPS | Burst damage | Execute low-HP enemies |
| **Warlock** | DPS/Support | Dark magic | Life drain, curse |

### 13.3 Faction System (Placeholder)

Factions provide future synergy bonuses but currently serve as flavor:

```
Factions:
- Iron Legion: Knights, Warriors — Defense synergy
- Shadow Guild: Rogues, Assassins — Crit synergy
- Celestial Order: Clerics, Paladins — Healing synergy
- Wild Tribes: Rangers, Warriors — Speed synergy
- Arcane Academy: Mages, Warlocks — Magic damage synergy
- Mercenary: Any class — No synergy, higher base stats
```

### 13.4 Personality & Quips

**Personality Traits (affect future AI, currently flavor):**
- **Brave:** Prioritizes highest threat target
- **Cunning:** Targets low-HP enemies
- **Stoic:** No quips, silent killer
- **Cheerful:** Encouraging quips on ally turns
- **Brooding:** Dark quips, focuses on self-preservation
- **Loyal:** Protects lowest HP ally

**Quip Examples:**
```
Summon: "I am [Name]. I will not disappoint you, Master."
Victory: "Another step higher, Master!"
Defeat: "I... I'm sorry... Master..."
Critical: "Feel my wrath!"
Low HP: "I can still fight!"
```

### 13.5 Visual Theme per Hero

Even without unique art, each hero has a visual theme:

```
Visual Theme:
- Portrait Background: Gradient based on element
- Card Border: Rarity color + thickness
- Class Icon: SVG icon, positioned top-right of portrait
- Element Icon: Small gem, positioned top-left
- Faction Banner: Subtle watermark on card background
- Nameplate: Color matches rarity
```

**Portrait Generation (Placeholder):**
Since we lack art assets, generate portraits using:
- CSS gradients + shapes (geometric portraits)
- Element color as base
- Class shape overlay (circle = cleric, diamond = rogue, square = knight, etc.)
- Rarity adds sparkles/glow intensity

---

## 14. Scalability Review

### 14.1 How Each System Scales

**Hero System (300+ heroes):**
- **Current:** Hero templates loaded from JSON array (10 templates)
- **Scaling:** JSON split by batch (heroes_batch_1.json, etc.) or loaded on demand by rarity
- **Roster:** Paginated display (20 per page), virtual scrolling for 300+ owned heroes
- **Memory:** Only active party + visible roster page in memory. Others in localStorage or IndexedDB.
- **Search/Filter:** Client-side filtering with debounced search. O(n) acceptable for 300.
- **Future:** Add `hero_packs.json` for seasonal/event heroes. Hot-swappable without code changes.

**Tower System (100+ floors):**
- **Current:** 30 handcrafted floor configs in JSON
- **Scaling:** Configs generated procedurally after floor 30 using formulas + seed
- **Floor selection:** Virtual scrolling list. Only visible floors rendered.
- **Memory:** Floor configs are lightweight (~200 bytes each). 100 floors = ~20KB. Manageable.
- **Future:** Add `floor_templates.json` for special event floors. Procedural generation uses templates as base.

**Combat System (300+ heroes, 100+ floors):**
- **Current:** Turn queue holds 5 heroes + 3-5 enemies = ~10 entities
- **Scaling:** Party size fixed at 5. Enemy count capped at 6. Queue never exceeds 12.
- **Performance:** O(n log n) per turn for queue sorting. n=12 is trivial.
- **Future:** Multiple parties (6 parties × 5 heroes = 30 heroes in memory). Still trivial.

**Save System:**
- **Current:** `localStorage` JSON string, single slot, basic checksum
- **Scaling:** 300 heroes × 200 bytes = 60KB. 100 floors progress = 10KB. Total < 100KB.
- **Limit:** `localStorage` is ~5MB. We have 50x headroom.
- **Future:** For equipment/artifacts, switch to IndexedDB (unlimited). localStorage for metadata + IndexedDB for inventory.

**Equipment (Future):**
- **Architecture:** Equipment is an array on `HeroInstance`. Each slot (weapon, armor, accessory) holds an item ID.
- **Scaling:** 300 heroes × 3 slots = 900 items. Items are lightweight objects.
- **Data:** `equipment_templates.json` with 500+ items. Loaded on demand by category.

**Artifacts & Relics (Future):**
- **Architecture:** Separate inventory system. Global artifacts (not per-hero) with activation conditions.
- **Scaling:** 100 artifacts = ~20KB. Activated by ID reference.

**Guilds (Future):**
- **Architecture:** Guild data is a separate module. Only loaded if player joins guild.
- **Scaling:** Guild data fetched from server (future). Client holds minimal guild state.

**Multiple Parties (Future):**
- **Architecture:** `currentParty` becomes `parties[]` array. Active party referenced by index.
- **Scaling:** 6 parties × 5 heroes = 30 hero references (UIDs). Trivial.

**Seasonal Events (Future):**
- **Architecture:** `event_configs.json` with start/end dates, special floor ranges, limited heroes.
- **Scaling:** Events are self-contained modules. Loaded only during active period.
- **Content Pipeline:** New event = new JSON file + new hero templates. No engine changes.

### 14.2 Database Evolution Path

```
Phase 1 (Now):     localStorage JSON (100KB max)
Phase 2 (Equip):   localStorage metadata + IndexedDB inventory (10MB)
Phase 3 (Guilds):  localStorage cache + Server sync (cloud saves)
Phase 4 (Events):  Server-driven event configs, client caches
```

### 14.3 Asset Scaling

```
Current (Prototype):  CSS-only visuals, no images
Phase 2 (Polish):     SVG icons, ~50KB total
Phase 3 (Art):        WebP portraits, lazy-loaded, ~500KB for 100 heroes
Phase 4 (Full):       Sprite sheets for combat animations, texture atlases
```

---

## 15. State Management

### 15.1 Ownership of Data

```
GameState (Single Source of Truth):
  ├── player: PlayerProgress
  ├── roster: HeroInstance[]
  ├── currentParty: string[] (UIDs)
  ├── currentFloor: number
  ├── maxClearedFloor: number
  ├── combatState: CombatSnapshot | null
  ├── settings: Settings
  └── lastSave: timestamp

DataSystem (Read-Only Configs):
  ├── heroTemplates: Map<id, HeroTemplate>
  ├── enemyTemplates: Map<id, EnemyTemplate>
  ├── floorConfigs: Map<number, FloorConfig>
  ├── skillTemplates: Map<id, SkillTemplate>
  └── dropTables: Map<id, DropTable>
```

**Rule:** Only `GameState` holds mutable player data. `DataSystem` is immutable after load.

### 15.2 Immutable vs Mutable State

**Immutable Updates (Always):**
- Hero roster modifications (add, remove, update)
- Party composition changes
- Currency changes
- Progress updates
- Settings changes

**Why Immutable:**
- Predictable change tracking for autosave
- Easy to implement undo/redo (future)
- Prevents accidental mutations across systems
- Enables efficient change detection for UI updates

**Implementation:**
```javascript
// GameState returns deep copies
const state = GameState.get();
const newState = produce(state, draft => {
  draft.player.totalGold += reward.gold;
});
GameState.set(newState);
```

**Mutable (Performance-Critical, Internal Only):**
- Combat tick calculations (temporary, not saved)
- Animation frame states
- UI hover/focus states
- Scroll positions

### 15.3 Event Flow

```
Event Bus Architecture:

Publisher → Event Bus → Subscribers

Events:
├── HERO_SUMMONED       → RosterUI, CurrencyUI, Toast
├── HERO_DIED           → RosterUI, MemorialUI, PermadeathModal
├── PARTY_CHANGED       → PartyUI, PowerDisplay
├── FLOOR_CLEARED       → TowerUI, RewardScreen, PlayerProgress
├── COMBAT_STARTED      → CombatScreen, MusicSystem
├── COMBAT_ENDED        → CombatScreen, Victory/DefeatScreen
├── CURRENCY_CHANGED    → All currency displays
├── SETTINGS_CHANGED    → AnimationSystem, SaveSystem
├── SAVE_COMPLETED      → Toast, Settings timestamp
└── ERROR_OCCURRED      → ErrorModal, Logging
```

**Event Flow Rules:**
- Systems publish events. They do NOT directly call other systems.
- UI subscribes to events and re-renders accordingly.
- Events carry payload (e.g., `{ heroUid, floorNumber, reward }`).
- One event can have multiple subscribers.

### 15.4 Update Lifecycle

```
1. USER ACTION
   ↓
2. UI CONTROLLER captures input
   ↓
3. SYSTEM processes logic (CombatSystem, HeroSystem, etc.)
   ↓
4. SYSTEM produces NEW STATE + SIDE EFFECTS
   ↓
5. GameState.set(newState) — immutable update
   ↓
6. Event Bus emits change events
   ↓
7. UI SUBSCRIBERS receive events, re-render
   ↓
8. AnimationSystem receives events, triggers animations
   ↓
9. SaveSystem queues auto-save (debounced 2s)
   ↓
10. UI is updated and responsive
```

**Critical Rule:** No system reads from another system's internal state. All reads go through `GameState`.

### 15.5 Save Lifecycle

```
Auto-Save Triggers:
- Every 30 seconds of idle time
- After any irreversible action (summon, combat end, permadeath)
- Before combat entry
- On browser `beforeunload` event
- On visibility change (tab switch)

Save Process:
1. Serialize GameState to JSON
2. Write to localStorage key "pmu_tower_save"
3. Emit SAVE_COMPLETED event
4. Update "last saved" timestamp in UI

Save Format:
{
  version: "1.0",
  timestamp: 1234567890,
  checksum: "abc123",
  data: { ... }
}

Load Process:
1. Read from localStorage
2. Validate version (migrate if needed)
3. Verify checksum
4. Deserialize into GameState
5. Emit SAVE_LOADED event
```

### 15.6 Autosave Timing

| Trigger | Debounce | Priority |
|---------|----------|----------|
| Currency change | 2s | Low |
| Roster change | 1s | Medium |
| Party change | 500ms | Medium |
| Combat start | Immediate | High |
| Combat end | Immediate | High |
| Permadeath confirm | Immediate | Critical |
| Settings change | 5s | Low |

### 15.7 Screen Synchronization

**Problem:** Multiple screens might be open (theoretically) or user rapidly navigates.

**Solution:**
- GameState is the single source of truth.
- Each screen's controller subscribes to relevant events.
- On navigation, screen controller reads current state and renders.
- No "stale state" — always read from GameState on entry.
- If combat is active, lock navigation to combat screen.

**Screen State Refresh:**
```javascript
// On screen entry
function onScreenEnter() {
  const state = GameState.get();
  render(state);

  // Subscribe to relevant events
  EventBus.on('CURRENCY_CHANGED', updateCurrencyDisplay);
  EventBus.on('HERO_DIED', updateRosterDisplay);
}

function onScreenLeave() {
  // Unsubscribe to prevent memory leaks
  EventBus.off('CURRENCY_CHANGED', updateCurrencyDisplay);
  EventBus.off('HERO_DIED', updateRosterDisplay);
}
```

---

## 16. Content Pipeline

### 16.1 Adding a Hero

**Step-by-Step:**

```
1. Create hero template in data/hero-templates.json:
   {
     "id": "warrior_flame_001",
     "name": "Ignis Vanguard",
     "rarity": 4,
     "class": "Warrior",
     "role": "DPS",
     "element": "fire",
     "faction": "Iron Legion",
     "baseStats": { "hp": 120, "atk": 85, "def": 45, "spd": 60 },
     "growthStats": { "hp": 8, "atk": 6, "def": 3, "spd": 4 },
     "skills": ["skill_fire_slash", "skill_blade_dance"],
     "personality": "Brave",
     "combatStyle": "Aggressive",
     "portraitTheme": "flame_knight"
   }

2. Add portrait asset (or CSS theme) in assets/portraits/

3. Update gacha-rates.json if hero should be summonable:
   {
     "pools": {
       "standard": {
         "weights": { "4": 0.05 },
         "heroes": ["...existing...", "warrior_flame_001"]
       }
     }
   }

4. Test: Summon and verify stats, skills, and visuals.

5. No engine code changes required.
```

### 16.2 Adding a Skill

```
1. Create skill template in data/skill-templates.json:
   {
     "id": "skill_fire_slash",
     "name": "Flame Slash",
     "description": "Deals 150% ATK fire damage to one enemy.",
     "type": "active",
     "targetType": "single",
     "damageType": "physical",
     "powerScale": 1.5,
     "element": "fire",
     "cooldown": 3,
     "effects": [
       { "type": "damage", "value": "1.5xATK" },
       { "type": "burn", "chance": 0.3, "duration": 2 }
     ],
     "animationKey": "fire_slash_anim"
   }

2. Add animation definition in css/animations.css or js/animations.js

3. Assign to hero templates that should use it

4. Test in combat

5. No engine code changes required.
```

### 16.3 Adding an Enemy

```
1. Create enemy template in data/enemy-templates.json:
   {
     "id": "enemy_goblin_grunt",
     "name": "Goblin Grunt",
     "level": 1,
     "stats": { "hp": 50, "atk": 15, "def": 8, "spd": 12 },
     "element": "earth",
     "skills": ["skill_club_bash"],
     "isBoss": false,
     "floorRange": [1, 10],
     "visualTheme": "goblin_green"
   }

2. Add to floor configs where it should appear

3. Test on target floor

4. No engine code changes required.
```

### 16.4 Adding a Floor

```
1. Create floor config in data/floor-configs.json:
   {
     "id": 31,  // First procedural floor (architecture ready)
     "name": "Floor 31: The Deep Descent",
     "type": "normal",
     "enemies": [
       { "templateId": "enemy_abyss_watcher", "count": 2 },
       { "templateId": "enemy_void_spawn", "count": 3 }
     ],
     "clearConditions": { "killAll": true, "surviveTurns": 0 },
     "recommendedPower": 15000,
     "difficultyMultiplier": 8.0,
     "rewards": {
       "gold": 3100,
       "gems": 15,
       "exp": 1550,
       "materials": [{ "id": "mat_abyss_shard", "chance": 0.2, "min": 1, "max": 2 }]
     }
   }

2. Ensure enemy templates exist for referenced enemies

3. Test by unlocking and playing

4. No engine code changes required.
```

### 16.5 Adding a Boss

```
1. Create boss enemy template (same as enemy, but isBoss: true):
   {
     "id": "boss_abyss_lord",
     "name": "Abyss Lord Malzahar",
     "level": 50,
     "stats": { "hp": 5000, "atk": 200, "def": 120, "spd": 80 },
     "element": "dark",
     "skills": ["skill_void_blast", "skill_dark_shield", "skill_abyss_rage"],
     "isBoss": true,
     "floorRange": [30, 30],
     "visualTheme": "boss_abyss"
   }

2. Create boss floor config:
   {
     "id": 30,
     "type": "boss",
     "enemies": [{ "templateId": "enemy_abyss_watcher", "count": 2 }],
     "bossEnemy": "boss_abyss_lord",
     "clearConditions": { "defeatBoss": true },
     "recommendedPower": 20000,
     "difficultyMultiplier": 10.0,
     "rewards": { ...enhanced rewards... }
   }

3. Add boss-specific animation keyframes

4. Test boss fight thoroughly

5. No engine code changes required (unless new boss mechanic needs new code).
```

### 16.6 Content Pipeline Summary

| Content Type | Files to Edit | Engine Code? | Test Steps |
|-------------|---------------|--------------|------------|
| Hero | hero-templates.json, gacha-rates.json | No | Summon, inspect stats, combat |
| Skill | skill-templates.json | No | Assign to hero, test in combat |
| Enemy | enemy-templates.json | No | Add to floor, test combat |
| Floor | floor-configs.json | No | Navigate, enter, clear |
| Boss | enemy-templates.json + floor-configs.json | No | Full boss fight |
| Event | event-configs.json (future) | No | Trigger, play, verify rewards |

**Content Pipeline Principle:** 90% of new content is data-only. Only new mechanics (e.g., a completely new combat system) require engine code.

---

## 17. Performance Budget

### 17.1 DOM Limits

| Metric | Budget | Rationale |
|--------|--------|-----------|
| Total DOM nodes per screen | < 500 | Mobile browsers struggle with > 1000 |
| Combat screen nodes | < 300 | Most complex screen, needs 60fps |
| Roster grid nodes | < 400 | Virtual scroll after 20 items |
| Event listeners | < 100 | Use event delegation where possible |
| CSS animations concurrent | < 6 | GPU texture limits on mobile |
| Nested DOM depth | < 12 | Layout thrashing prevention |

**Enforcement:**
- Use `document.querySelectorAll('*').length` to audit
- Combat screen uses pooled DOM nodes (see 17.6)
- Roster uses `content-visibility: auto` for off-screen cards

### 17.2 Animation Limits

| Animation Type | Max Concurrent | GPU Layer? |
|---------------|----------------|------------|
| Damage numbers | 6 | Yes (will-change) |
| HP bar tweens | 10 | Yes |
| Particle effects | 12 | Yes |
| Screen shake | 1 | Yes |
| Portrait idle | 5 | No (CSS keyframes) |
| Background parallax | 1 | Yes |
| Modal transitions | 1 | Yes |

**Rule:** If budget exceeded, queue animations or skip non-essential ones.

### 17.3 Update Frequency

| System | Update Rate | Method |
|--------|-------------|--------|
| Combat logic | 60fps (requestAnimationFrame) | Game loop |
| HP bar rendering | 60fps | CSS transitions |
| Damage numbers | On event | CSS animations |
| UI state | On event | Event-driven |
| Auto-save | Debounced 2s | setTimeout |
| Animation cleanup | Every 5s | Interval |
| Memory check | Every 30s | Interval |

**Combat tick rate:** Independent of rendering. Logic runs at fixed timestep (100ms per turn at 1x). Rendering interpolates between states.

### 17.4 Memory Considerations

| Asset Type | Memory Budget | Strategy |
|-----------|---------------|----------|
| Game state | < 500KB | JSON only, no circular refs |
| Hero templates | < 200KB | Load on demand, cache in Map |
| Enemy templates | < 100KB | Load on demand |
| Floor configs | < 200KB | 30 handcrafted, procedural after |
| Combat snapshot | < 50KB | Temporary, discarded after combat |
| DOM nodes | < 5MB | Pooling, recycling |
| Event listeners | < 1MB | Delegation, cleanup on leave |
| Total JS heap | < 50MB | No memory leaks, cleanup intervals |

**Memory Monitoring:**
```javascript
// Check every 30s
if (performance.memory) {
  const used = performance.memory.usedJSHeapSize / 1048576;
  if (used > 100) { // 100MB warning
    console.warn('Memory high:', used + 'MB');
    // Trigger cleanup
  }
}
```

### 17.5 Lazy Rendering

| Feature | Lazy Load Trigger |
|---------|-------------------|
| Roster pages | IntersectionObserver on scroll |
| Floor list | Render visible ± 5 floors |
| Hero detail | On expand/inspect |
| Summon history | On tab switch |
| Combat log | On expand |

**Implementation:**
```javascript
// IntersectionObserver for roster grid
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      renderHeroCard(entry.target);
    } else {
      recycleHeroCard(entry.target);
    }
  });
}, { rootMargin: '100px' });
```

### 17.6 Pooling Strategy

**Object Pools (Combat):**

```javascript
// Damage number pool
const damageNumberPool = {
  pool: [],
  active: [],

  acquire() {
    let el = this.pool.pop();
    if (!el) {
      el = document.createElement('div');
      el.className = 'damage-number';
    }
    this.active.push(el);
    return el;
  },

  release(el) {
    this.active = this.active.filter(e => e !== el);
    el.remove();
    el.style = '';
    el.textContent = '';
    this.pool.push(el);
  }
};

// Max pool size: 20 damage numbers
// Pre-allocate 10 on combat start
```

**Pooled Elements:**
- Damage numbers
- Status effect icons
- Particle divs
- Combat log entries (keep last 50)

### 17.7 Asset Loading Strategy

| Asset Type | Load Time | Method |
|-----------|-----------|--------|
| CSS | Blocking, head | `<link rel="stylesheet">` |
| JS modules | Deferred | `<script type="module" defer>` |
| JSON data | Async, startup | `fetch()` during loading screen |
| SVG icons | Inline or sprite | SVG sprite sheet, <use> |
| Portraits (future) | Lazy | `loading="lazy"` + IntersectionObserver |
| Fonts | Preconnect + swap | `display=swap` |

**Loading Sequence:**
```
1. Show loading screen (CSS only, instant)
2. Load CSS + Fonts (blocking, < 1s)
3. Load JS modules (deferred, parallel)
4. Fetch JSON configs (async, parallel)
5. Initialize GameState
6. Hide loading screen, show Title
```

**Critical CSS:** Inline first-screen CSS in `<head>` to prevent FOUC.

---

## 18. Risk Assessment

### 18.1 Risk: localStorage Corruption or Loss

**Why it's a risk:**
- `localStorage` can be cleared by browser, user, or OS cleanup.
- No built-in backup mechanism.
- A single corrupted save destroys all progress.

**Impact:** CRITICAL — Player loses all progress. Permadeath is already harsh; losing the save file is unacceptable.

**Mitigation:**
- **Export/Import:** Settings screen provides "Export Save" (JSON download) and "Import Save" (file upload).
- **Checksum validation:** Save includes hash. On load, validate. If corrupted, show recovery options.
- **Session backup:** Keep a `session_backup` in `sessionStorage` that updates every minute. Survives page refresh but not tab close.
- (Architecture ready for multiple save slots, but not implemented in prototype.)

### 18.2 Risk: Combat Animation Performance on Low-End Mobile

**Why it's a risk:**
- 60fps CSS animations with concurrent effects can drop frames on budget Android devices.
- Screen shake + particle effects + damage numbers + HP bar updates = GPU overload.

**Impact:** HIGH — Choppy combat breaks immersion. Player may abandon prototype.

**Mitigation:**
- **Respect `prefers-reduced-motion`:** Disable shake, particles, and slow-mo for users who prefer reduced motion.
- **Animation budget enforcement:** Hard cap of 6 concurrent animations. Queue or drop excess.
- **FPS monitoring:** If frame rate drops below 30fps for 3s, auto-reduce effects and show "Performance mode activated" toast.
- **Particle fallback:** Use CSS-only effects (box-shadow pulses) instead of DOM nodes for low-end.
- (Architecture ready for automatic device quality scaling, but not implemented in prototype.)

### 18.3 Risk: State Desynchronization Between Systems

**Why it's a risk:**
- Event-driven architecture can have race conditions.
- If CombatSystem emits `HERO_DIED` before GameState updates, UI might render stale data.
- Multiple rapid actions (e.g., summon 10 heroes quickly) might overwhelm the event bus.

**Impact:** MEDIUM — Visual glitches, incorrect UI state, potential data loss.

**Mitigation:**
- **Strict update order:** GameState updates FIRST, then events emit. UI never reads before state is committed.
- **Event queue:** Events are queued and processed in order, not async.
- **State snapshots:** Before irreversible actions, snapshot state. Allow rollback if error occurs.
- **Debug mode:** Dev-only overlay showing current event queue and state hash.
- **Unit tests:** Each system has isolated tests with mocked GameState.

### 18.4 Risk: Balance Issues Making Game Unplayable

**Why it's a risk:**
- Data-driven balance means a single JSON value can make floors impossible or trivial.
- Permadeath + bad balance = player stuck with no viable heroes, forced to reset.

**Impact:** HIGH — Unplayable prototype = failed project.

**Mitigation:**
- **Balance sandbox:** Separate `balance-test.json` config for rapid iteration.
- **Difficulty validation script:** Automated check that each floor's recommended power is achievable with average summons from previous floors.
- **Catch-up mechanic:** If player loses all good heroes, first summon after total wipe has guaranteed 3★+ (pity system).
- **Playtesting checklist:** Each phase includes "play floor 1-10, 25, 30" as exit criteria.
- **Telemetry (future):** Track where players get stuck most.

### 18.5 Risk: Scope Creep During Implementation

**Why it's a risk:**
- "Just one more feature" mentality.
- Combat feel improvements can balloon into full animation engine.
- Hero identity can lead to full narrative system.

**Impact:** MEDIUM — Delayed prototype, incomplete core systems.

**Mitigation:**
- **Strict phase gates:** No moving to next phase until current phase meets exit criteria.
- **Feature freeze after Phase 5:** Only bug fixes in Phase 6.
- **Parking lot:** Document "nice to have" ideas in Future Roadmap appendix for post-prototype.
- **Timeboxing:** Each phase has max time. If incomplete, cut features and document for future.
- **Daily check:** Before coding, ask: "Does this support the core loop?"

### 18.6 Risk: Browser Compatibility Issues

**Why it's a risk:**
- CSS custom properties, ES modules, IntersectionObserver, and modern JS features may fail on older browsers.
- Mobile browsers (Safari iOS, Chrome Android) have quirks.

**Impact:** MEDIUM — Prototype doesn't run for some users.

**Mitigation:**
- **Target browsers:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+. No IE support.
- **Feature detection:** Check for `localStorage`, `IntersectionObserver`, `requestAnimationFrame` on load.
- **Graceful degradation:** If `localStorage` unavailable, show "Private browsing detected. Progress will not be saved."
- **Testing:** Test on actual iOS Safari and Android Chrome before each milestone.

---

## 19. Development Roadmap

### 19.1 Phase 1: Foundation
**Objective:** Core systems working with placeholder UI. Reach a playable state where a hero can be created, saved, and loaded.

**Deliverables:**
- [ ] Project structure setup
- [ ] CSS design tokens implemented (`variables.css`)
- [ ] GameState system with reactive updates
- [ ] SaveSystem with localStorage, basic checksum, export/import
- [ ] DataSystem loading all JSON configs
- [ ] HeroSystem creating heroes from templates
- [ ] Basic screen navigation (HTML files + router)
- [ ] Title screen and Hub screen with navigation

**Dependencies:** None

**Completion Criteria:**
- Can create a hero, save it, refresh page, hero persists
- Can navigate between placeholder screens
- CSS tokens are used consistently (no hardcoded values)

---

### 19.2 Phase 2: Heroes & Summoning
**Objective:** Hero roster and gacha system functional. Player can summon, view, and manage heroes.

**Deliverables:**
- [ ] HeroCard component (compact + detailed variants)
- [ ] Roster screen with sort, filter, and inspect
- [ ] Name generator with variety
- [ ] Gacha summon logic with probability table
- [ ] Summon screen with rarity animation
- [ ] Currency system (Gold/Gems) with persistent tracking
- [ ] At least 10 hero templates across 3 rarities

**Dependencies:** Phase 1

**Completion Criteria:**
- Can summon heroes of different rarities
- Roster displays correctly with all hero identity fields
- Currency updates correctly on summon, persists on save
- Summon probabilities match config (test with 1000 simulated pulls)

---

### 19.3 Phase 3: Combat Engine
**Objective:** Auto-battle system with full visual feedback. The core gameplay loop comes alive.

**Deliverables:**
- [ ] CombatSystem with initiative queue, turn logic, damage calc
- [ ] CombatBar (HP bars) with animated updates
- [ ] InitiativeQueue visual timeline
- [ ] DamageNumber floating text with pool
- [ ] Skill execution with wind-up and recovery animations
- [ ] MasterSkillSystem (heal, buff, retreat)
- [ ] Combat screen with full layout and controls
- [ ] Speed toggle (1x/2x/3x)
- [ ] Screen shake, hit feedback, critical effects
- [ ] At least 5 enemy templates and 5 skill templates

**Dependencies:** Phase 2

**Completion Criteria:**
- Battle plays out automatically with visible queue
- Heroes and enemies take turns, deal damage
- HP bars update smoothly
- Master Skills work and have limited uses
- Can speed up combat
- 60fps maintained during combat on mid-range mobile

---

### 19.4 Phase 4: Tower & Party
**Objective:** Party formation and tower navigation. Player can select floors, build teams, and enter combat.

**Deliverables:**
- [ ] PartySlot component with tap-to-select
- [ ] PartySystem with validation and power calculation
- [ ] FloorTile component with all states (locked, current, cleared, boss)
- [ ] TowerSystem with floor configs, unlock logic, difficulty scaling
- [ ] Tower Select screen with floor map
- [ ] Party Select screen with power comparison and role indicators
- [ ] 30 handcrafted floor configs (1-30) with 6 boss floors

**Dependencies:** Phase 3

**Completion Criteria:**
- Floor unlock logic works: clear floor N → unlock floor N+1
- Boss floors (5, 10, 15, 20, 25, 30) are visually distinct and harder
- Party power calculation is accurate and transparent
- Cannot enter floor without valid party
- Recommended power scales appropriately
- Can climb from floor 1 to 30 (with appropriate grinding)

---

### 19.5 Phase 5: Rewards & Permadeath
**Objective:** Victory/defeat flow with permanent consequences. The emotional core of the game.

**Deliverables:**
- [ ] Victory detection and Victory Screen
- [ ] Defeat detection with death check
- [ ] Permadeath: remove dead heroes from roster permanently
- [ ] Memorial log with hero history
- [ ] RewardSystem distributing rewards on victory
- [ ] Victory Screen with loot, XP, level-ups
- [ ] Defeat Screen with survivor list, memorial, confirmation
- [ ] Auto-save before and after combat
- [ ] First clear bonus logic
- [ ] Catch-up mechanic on total party wipe

**Dependencies:** Phase 4

**Completion Criteria:**
- Dead heroes are permanently removed from roster
- Memorial correctly records fallen heroes with stats
- Rewards match floor config exactly
- First clear gives bonus rewards
- XP gain causes level-ups with visual feedback
- Save is consistent before and after combat
- Player can recover from total party wipe
- Full playthrough from floor 1 to 10 is possible

---

### 19.6 Phase 6: Polish & Launch
**Objective:** Make it feel like a real game. UI polish, balance, accessibility, and performance.

**Deliverables:**
- [ ] All screen transitions and animations implemented
- [ ] Responsive design verified on mobile and desktop
- [ ] Tooltips on all interactive elements
- [ ] Balance pass: numbers tuned for 30 floors
- [ ] Hidden objectives on 5 select floors
- [ ] Settings screen with reset, export/import, animation toggle
- [ ] All empty states implemented
- [ ] All loading states implemented
- [ ] All error states implemented
- [ ] Accessibility audit passed
- [ ] Performance budget met
- [ ] Code cleanup and documentation

**Dependencies:** Phase 5

**Completion Criteria:**
- No console errors in any flow
- Smooth 60fps animations
- Playable on mobile and desktop
- Color contrast meets WCAG AA
- `prefers-reduced-motion` fully supported
- Save system robust (survives refresh, crash, export/import)
- Balance: average player can reach floor 15 in 2 hours
- Balance: dedicated player can reach floor 30 in 6 hours

---

## 20. Milestones

### 20.1 Milestone 1: Foundation (End of Phase 1)

**Expected Deliverables:**
- [ ] Project structure with all folders and base files
- [ ] CSS design tokens implemented (`variables.css`)
- [ ] GameState system with immutable updates
- [ ] SaveSystem with localStorage, basic checksum, export/import
- [ ] DataSystem loading all JSON configs
- [ ] HeroSystem creating heroes from templates
- [ ] Basic screen navigation (HTML files + router)
- [ ] Title screen and Hub screen with navigation

**Demo State:**
- Open prototype → Title screen → Hub
- Can view placeholder Tower Select, Roster, Summon screens
- Can create a test hero, save, refresh, hero persists
- Can export and import save JSON

**Success Criteria:**
- No console errors
- Save/load works across browser refreshes
- Navigation between all screens is smooth
- CSS tokens are used consistently (no hardcoded values)

**Testing Checklist:**
- [ ] Open in Chrome, Firefox, Safari
- [ ] Create hero, close tab, reopen, verify persistence
- [ ] Export save, clear localStorage, import save, verify restoration
- [ ] Resize window: mobile (375px), tablet (768px), desktop (1200px)
- [ ] Test with keyboard navigation only
- [ ] Check color contrast with WCAG tool

**Exit Conditions:**
- All success criteria met
- Code review passes (no TODOs, commented code, or hacks)
- Performance audit: < 100 DOM nodes on Title screen, < 300 on Hub

---

### 20.2 Milestone 2: Heroes & Summoning (End of Phase 2)

**Expected Deliverables:**
- [ ] HeroCard component (compact + detailed)
- [ ] Roster screen with sort, filter, inspect
- [ ] Name generator with variety
- [ ] Gacha summon logic with probability table
- [ ] Summon screen with rarity animation
- [ ] Currency system (Gold/Gems) with persistent tracking
- [ ] At least 10 hero templates across 3 rarities

**Demo State:**
- From Hub → Summon → Pull heroes (single and multi)
- View summoned heroes in Roster
- Inspect hero details (stats, skills, personality)
- Currency updates correctly on summon
- Roster shows empty state before first summon

**Success Criteria:**
- Summon probabilities match config (test with 1000 simulated pulls)
- Roster displays correctly with all hero identity fields
- Currency never goes negative
- Animations feel satisfying (rarity reveal builds tension)

**Testing Checklist:**
- [ ] Simulate 1000 summons, verify rarity distribution matches config (±5%)
- [ ] Summon with insufficient currency → error state
- [ ] Fill roster to 50 heroes, test scroll performance
- [ ] Test filter by rarity, element, class
- [ ] Test sort by level, rarity, power
- [ ] Verify long-press on mobile shows inspect
- [ ] Check animation with `prefers-reduced-motion`

**Exit Conditions:**
- Gacha rates statistically validated
- Roster performs at 60fps with 50 heroes
- All hero identity fields display correctly
- No memory leaks after 50 summons

---

### 20.3 Milestone 3: Combat Engine (End of Phase 3)

**Expected Deliverables:**
- [ ] CombatSystem with initiative queue, turn logic, damage calc
- [ ] CombatBar (HP bars) with animated updates
- [ ] InitiativeQueue visual timeline
- [ ] DamageNumber floating text with pool
- [ ] Skill execution with wind-up and recovery animations
- [ ] MasterSkillSystem (heal, buff, retreat)
- [ ] Combat screen with full layout and controls
- [ ] Speed toggle (1x/2x/3x)
- [ ] Screen shake, hit feedback, critical effects
- [ ] At least 5 enemy templates and 5 skill templates

**Demo State:**
- Enter combat on any floor
- Watch auto-battle play out with full visual feedback
- Use Master Skills during combat
- Toggle speed
- Combat resolves with victory or defeat

**Success Criteria:**
- Combat plays automatically without player input
- Turn order respects SPD stat + variance
- Damage calculation matches formula exactly
- HP bars update smoothly
- Master Skills work and have limited uses
- Speed toggle changes animation speed proportionally
- 60fps maintained during combat on mid-range mobile

**Testing Checklist:**
- [ ] Fight 10 battles, verify no stuck states
- [ ] Test all 3 speed settings
- [ ] Use all 3 Master Skills, verify effects and limits
- [ ] Trigger critical hit, verify slow-mo and visual effects
- [ ] Trigger screen shake, verify no layout thrashing
- [ ] Test with 5 heroes vs 1 enemy (fast battle)
- [ ] Test with 5 heroes vs 5 enemies (complex battle)
- [ ] Monitor FPS during 10-battle sequence
- [ ] Test retreat: verify escape works, no rewards, heroes survive
- [ ] Test with `prefers-reduced-motion`: verify shake and slow-mo disabled

**Exit Conditions:**
- Combat is visually satisfying at 1x speed
- No combat soft locks (infinite loops, stuck turns)
- FPS stays above 45 on test device
- All animations complete before next turn begins

---

### 20.4 Milestone 4: Tower & Party (End of Phase 4)

**Expected Deliverables:**
- [ ] PartySlot component with tap-to-select
- [ ] PartySystem with validation and power calculation
- [ ] FloorTile component with all states (locked, current, cleared, boss)
- [ ] TowerSystem with floor configs, unlock logic, difficulty scaling
- [ ] Tower Select screen with floor map
- [ ] Party Select screen with power comparison and role indicators
- [ ] 30 handcrafted floor configs (1-30) with 6 boss floors

**Demo State:**
- From Hub → Tower Select → See floors 1-30
- Floor 1 unlocked, others locked
- Select Floor 1 → Party Select → Assign 5 heroes
- See power comparison (party vs recommended)
- Enter combat and clear floors
- Boss floors at 5, 10, 15, 20, 25, 30

**Success Criteria:**
- Floor unlock logic works: clear floor 1 → unlock floor 2
- Boss floors are visually distinct and harder
- Party power calculation is accurate and transparent
- Cannot enter floor without valid party
- Recommended power scales appropriately
- Can climb from floor 1 to 30 (with appropriate grinding)

**Testing Checklist:**
- [ ] Clear floor 1, verify floor 2 unlocks
- [ ] Attempt to enter locked floor → blocked with message
- [ ] Attempt to enter with empty party → blocked
- [ ] Party power updates correctly when swapping heroes
- [ ] Test with 1★ heroes only → verify floor 1 is winnable but challenging
- [ ] Test with 5★ heroes → verify floor 1 is easy
- [ ] Verify boss floor has boss enemy template
- [ ] Check mobile: tap-to-select party slots
- [ ] Play through to floor 10
- [ ] Play through to floor 30 (with grinding)

**Exit Conditions:**
- Can climb from floor 1 to floor 30
- Party formation is intuitive on mobile
- Floor difficulty feels progressive
- No soft locks (always a path forward)

---

### 20.5 Milestone 5: Rewards & Permadeath (End of Phase 5)

**Expected Deliverables:**
- [ ] Victory detection and Victory Screen
- [ ] Defeat detection with death check
- [ ] Permadeath: remove dead heroes from roster permanently
- [ ] Memorial log with hero history
- [ ] RewardSystem distributing rewards on victory
- [ ] Victory Screen with loot, XP, level-ups
- [ ] Defeat Screen with survivor list, memorial, confirmation
- [ ] Auto-save before and after combat
- [ ] First clear bonus logic
- [ ] Catch-up mechanic on total party wipe

**Demo State:**
- Win a floor → Victory Screen → See rewards, hero XP, level-ups → Return to Hub
- Lose a floor → Defeat Screen → See who died → Confirm permadeath → Heroes removed → Return to Hub
- Lose all heroes → Must summon new ones → Catch-up mechanic triggers

**Success Criteria:**
- Dead heroes are permanently removed from roster
- Memorial correctly records fallen heroes with stats
- Rewards match floor config exactly
- First clear gives bonus rewards
- XP gain causes level-ups with visual feedback
- Save is consistent before and after combat
- Catch-up mechanic triggers on total party wipe

**Testing Checklist:**
- [ ] Win floor 1, verify rewards, verify save
- [ ] Lose floor 1, 1 hero dead: verify permadeath flow
- [ ] Lose floor 1, all dead: verify total wipe handling
- [ ] Verify memorial shows correct hero data
- [ ] Verify dead hero no longer appears in roster or party select
- [ ] Verify currency updates correctly after victory
- [ ] First clear bonus only applies once
- [ ] Replay cleared floor: reduced rewards
- [ ] Verify auto-save triggered before combat entry
- [ ] Force-close browser during combat, reopen, verify state recovery
- [ ] Verify catch-up mechanic on total wipe

**Exit Conditions:**
- Permadeath feels consequential but not unfair
- Player can recover from total party wipe
- No heroes "ghost" in roster after death
- Save corruption handled gracefully
- Full playthrough from floor 1 to 10 is possible

---

### 20.6 Milestone 6: Polish & Launch (End of Phase 6)

**Expected Deliverables:**
- [ ] All screen transitions and animations implemented
- [ ] Responsive design verified on mobile and desktop
- [ ] Tooltips on all interactive elements
- [ ] Balance pass: numbers tuned for 30 floors
- [ ] Hidden objectives on 5 select floors
- [ ] Settings screen with reset, export/import, animation toggle
- [ ] All empty/loading/error states implemented
- [ ] Accessibility audit passed
- [ ] Performance budget met
- [ ] Code cleanup and documentation

**Demo State:**
- Complete game loop from Title → Hub → Summon → Roster → Tower → Combat → Victory/Defeat
- Can climb from floor 1 to 30 (with grinding and strategy)
- All screens feel polished and professional
- Mobile experience is native-app quality

**Success Criteria:**
- No console errors in any flow
- 60fps on mid-range mobile (tested)
- Playable entirely with keyboard (desktop) or touch (mobile)
- Color contrast meets WCAG AA
- `prefers-reduced-motion` supported
- Save robust (survives refresh, crash, export/import)
- Balance: average player reaches floor 15 in 2 hours
- Balance: dedicated player reaches floor 30 in 6 hours

**Testing Checklist:**
- [ ] Full playthrough: floor 1 to 10 (30 minutes)
- [ ] Full playthrough: floor 1 to 30 (6 hours)
- [ ] Test on iOS Safari (physical device or emulator)
- [ ] Test on Android Chrome (physical device)
- [ ] Test with screen reader (NVDA or VoiceOver)
- [ ] Test with keyboard only (Tab, Enter, Space, Escape)
- [ ] Test with `prefers-reduced-motion`
- [ ] Test with 200% browser zoom
- [ ] Stress test: summon 100 heroes, verify roster performance
- [ ] Stress test: fight 50 battles in a row, verify no memory leaks
- [ ] Verify all export/import flows
- [ ] Verify reset save flow
- [ ] Check all empty states
- [ ] Check all loading states
- [ ] Check all error states
- [ ] Verify no placeholder text remains ("Lorem ipsum", etc.)
- [ ] Final code review: no TODOs, no commented code, no console.logs

**Exit Conditions:**
- All success criteria met
- All testing checklist items passed
- Performance budget verified
- Accessibility audit passed
- Player test: 1 external player completes floor 10 without guidance
- **READY FOR LAUNCH**

---

## 21. Future Roadmap Appendix

These features are **not in scope** for the prototype but are architecturally supported. They are documented here so the prototype's design does not block them later.

### 21.1 Equipment System
- Weapons, armor, and accessories for each hero
- Equipment templates in JSON
- Crafting and modification (future Waiting Room feature)
- Visual equipment slots on hero cards

### 21.2 Artifacts & Relics
- Global artifacts that activate under conditions
- Relic inventory separate from hero equipment
- Artifact synergy bonuses

### 21.3 Skill Trees & Learning
- Heroes gain skill points on level-up
- Branching skill trees per class
- Skill learning from combat (as in Pick Me Up source material)

### 21.4 Base Building (Waiting Room)
- Facilities for hero training, equipment crafting, and recovery
- Facility upgrades using materials
- Multiple rooms with different functions

### 21.5 Multi-Party System
- 6 parties of 5 heroes each
- Party presets for different strategies
- Quick-swap between parties

### 21.6 Guilds & Social
- Guild membership and chat
- Guild boss raids
- Shared resources and buffs
- Server-side guild data

### 21.7 PvP & Leaderboards
- Arena combat vs. other players' parties
- Ranked seasons
- Leaderboards for highest floor cleared

### 21.8 Seasonal Events
- Limited-time event floors
- Event-exclusive heroes
- Special drop rates and rewards
- Event-driven by server config

### 21.9 Cloud Saves & Cross-Platform
- Server-side save storage
- Play across devices
- Account system
- Backup and restore

### 21.10 Procedural Floor Generation (1000+ Floors)
- Formula-based enemy scaling after floor 30
- Procedural enemy group composition
- Randomized hidden objectives
- Infinite scaling difficulty

### 21.11 Advanced AI & Tactics
- Player-configurable AI priorities per hero
- Formation bonuses (specific layouts grant buffs)
- Chain skills (combo attacks when heroes are together)
- Environmental effects (terrain modifiers)

### 21.12 Narrative & Story
- Floor descriptions with lore
- Hero backstories
- Event-driven story chapters
- Cutscenes for major milestones

### 21.13 Audio
- Sound effects for combat, UI, summons
- Background music per screen
- Dynamic music intensity during combat
- Voice lines for hero quips

---

## Final Approval Checklist

Before implementation begins, confirm:

- [ ] Design Pillars guide all decisions
- [ ] Balancing Philosophy defines clear targets
- [ ] Scope is 30 handcrafted floors, architecture ready for 100+
- [ ] Production-level features are identified but not implemented
- [ ] Roadmap order: Foundation → Heroes → Combat → Tower → Rewards → Polish
- [ ] UI/UX Blueprint covers all screens and states
- [ ] Design System has complete token set
- [ ] Combat Feel plan is satisfying and achievable
- [ ] Hero Identity dimensions are defined
- [ ] Scalability review addresses future growth
- [ ] State Management is predictable and debuggable
- [ ] Content Pipeline is data-driven
- [ ] Performance Budget is realistic and enforceable
- [ ] Risk Assessment has mitigation for all critical risks
- [ ] Milestones are measurable and end with playable demos
- [ ] Future Roadmap is separated from prototype scope

**Once approved, we proceed to Phase 1: Foundation.**
