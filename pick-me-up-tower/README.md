# Pick Me Up, Infinite Gacha — Tower Prototype

A tower-climbing idle auto-battler with permadeath, inspired by *Pick Me Up, Infinite Gacha*.

Built with vanilla HTML/CSS/JS — no frameworks, no build tools, no dependencies.

---

## Quick Start

```bash
# Option 1 — Node.js (npx)
npx serve pick-me-up-tower

# Option 2 — Python
cd pick-me-up-tower && python3 -m http.server 8080

# Option 3 — VS Code
# Install "Live Server" extension → right-click index.html → Open with Live Server

# Option 4 — Any static server
# Serve the pick-me-up-tower/ directory on any HTTP server
```

Then open `http://localhost:8080` (or whatever port your server uses).

**ES modules require a local server.** Opening `index.html` directly via `file://` will not work — browsers block ES module scripts on the `file://` protocol for security reasons.

---

## Technology

- **Runtime:** Vanilla JS (ES modules)
- **State:** Immutable GameState with Event Bus
- **Persistence:** localStorage (checksummed, export/import)
- **Data:** JSON configs (heroes, enemies, floors, skills)
- **UI:** CSS custom properties design system
- **Layout:** Landscape-only (primary target: Samsung Galaxy A34, 2340×1080)

## Project Structure

```
pick-me-up-tower/
├── index.html                 # Entry point
├── Architecture.md            # System diagram, APIs, event/state flow
├── Balancing.md               # Economy, XP, gacha, floor scaling
├── KnownLimitations.md        # Deferred features, tech debt, roadmap
├── UI_Implementation_Guide.md # DOM contract for GLM/UI redesign
│
├── css/
│   ├── reset.css              # CSS reset
│   ├── variables.css          # Design tokens (colors, spacing, typography)
│   ├── base.css               # Base layout, buttons, modals, toasts
│   └── screens/               # Per-screen stylesheets
│       ├── title.css          # Title screen
│       ├── hub.css            # Hub + placeholders
│       ├── roster.css         # Roster + hero cards + inspect modal
│       ├── summon.css         # Summon screen
│       ├── tower-select.css   # Floor list tiles
│       ├── party-select.css   # Slot + hero assignment
│       ├── combat.css         # Battlefield, portraits, MS, floating text
│       ├── victory.css        # Victory rewards
│       └── defeat.css         # Defeat permadeath confirmation
│
├── js/
│   ├── main.js                # Boot sequence, screen registration
│   ├── core/
│   │   ├── EventBus.js        # Pub/sub with queue + depth limit
│   │   ├── GameState.js       # Single source of truth, immutable
│   │   ├── SaveSystem.js      # localStorage + checksum + export/import
│   │   └── DataSystem.js      # JSON config loader
│   ├── systems/
│   │   ├── NavigationSystem.js    # Screen router with params
│   │   ├── HeroSystem.js          # Hero create/level/kill/memorial
│   │   ├── PartySystem.js         # Validate/slots/power
│   │   ├── TowerSystem.js         # Floors/unlock/enemies/rewards
│   │   ├── SummonSystem.js        # Gacha + pity
│   │   ├── RewardSystem.js        # Pure reward calc + catch-up
│   │   ├── CombatEngine.js        # rAF timestep, turn queue, damage
│   │   └── EffectResolver.js      # Data-driven effect table
│   └── ui/
│       ├── ScreenManager.js       # Lifecycle + DOM helpers
│       ├── TitleScreen.js         # Continue / New Game
│       ├── HubScreen.js           # Status + navigation grid
│       ├── TowerSelectScreen.js   # Floor selection with preview
│       ├── PartySelectScreen.js   # Party formation
│       ├── CombatScreen.js        # Engine + renderer controller
│       ├── CombatRenderer.js      # DOM/pools/animations
│       ├── RosterScreen.js        # Sort/filter/inspect
│       ├── HeroCard.js            # Compact + detailed views
│       ├── SummonScreen.js        # Single/multi + result reveal
│       ├── VictoryScreen.js       # Rewards + level-ups
│       ├── DefeatScreen.js        # Permadeath confirmation
│       └── PlaceholderScreen.js   # Generic stub
│
└── data/
    ├── hero-templates.json    # 10 templates (rarity 1-5)
    ├── enemy-templates.json   # 15 templates (8 normal + 1 boss + 4 new bosses)
    ├── floor-configs.json     # 30 handcrafted floors (6 bosses)
    ├── skill-templates.json   # 15 skill definitions
    ├── gacha-rates.json       # Weights + pity + costs
    └── drop-tables.json       # Reward scaling
```

## Architecture

GameState is the single source of truth. Systems are functional modules that read state, compute, and return new state. All communication goes through EventBus. No system directly calls another system's internals.

See `Architecture.md` for the full system diagram, public APIs, event flow, and state flow.

## Balance

All game balance is in `data/*.json` files. No hardcoded values in JavaScript.

See `Balancing.md` for economy values, XP curves, gacha rates, and floor scaling.

## Known Limitations

See `KnownLimitations.md` for deferred features, technical debt, and future roadmap.
