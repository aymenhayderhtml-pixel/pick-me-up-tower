# UI Implementation Guide — For GLM (UI Designer)

This document tells you exactly what you can redesign without breaking functionality and what must stay untouched.

---

## Layer Rules

```
UI Controller (js/ui/*.js)  ←  reads/writes these DOM elements
      │
      ▼
HTML (index.html)           ←  provides IDs, data-*, class names
      │
      ▼
CSS (css/*.css)             ←  styles via tokens, no layout-breaking changes
```

**Rules:**
- You can redesign any CSS. Stick to the design tokens in `css/variables.css`.
- You can restructure HTML inside screens — but **do not remove or rename IDs, data-* attributes, or queried class names** listed below.
- You can add new DOM elements, wrap existing ones, change tag types (`div`→`section`, `button`→`a`).
- You cannot change the `id="screen-{name}"` pattern — NavigationSystem depends on it.
- You cannot remove loading screen elements — the boot sequence references them until hidden.

---

## Screen Inventory

| Screen | ID | File | Status |
|---|---|---|---|
| Loading | `#loading-screen` | `index.html` inline | Boot sequence, hidden after load |
| Title | `#screen-title` | `js/ui/TitleScreen.js` | Safe to redesign |
| Hub | `#screen-hub` | `js/ui/HubScreen.js` | Safe to redesign |
| Tower Select | `#screen-tower-select` | `js/ui/TowerSelectScreen.js` | Safe to redesign |
| Party Select | `#screen-party-select` | `js/ui/PartySelectScreen.js` | Safe to redesign |
| Combat | `#screen-combat` | `js/ui/CombatScreen.js` | **Most complex — see Combat section** |
| Victory | `#screen-victory` | `js/ui/VictoryScreen.js` | Safe to redesign |
| Defeat | `#screen-defeat` | `js/ui/DefeatScreen.js` | Safe to redesign |
| Roster | `#screen-roster` | `js/ui/RosterScreen.js` | Safe to redesign |
| Summon | `#screen-summon` | `js/ui/SummonScreen.js` | Safe to redesign |
| Settings | `#screen-settings` | Placeholder only | Safe to replace entirely |

---

## DOM IDs — Do Not Change

These IDs are queried by `document.getElementById()` in JavaScript. Changing them will break functionality.

### Loading Screen
| ID | Used By |
|---|---|
| `#loading-screen` | `main.js` — hidden after boot |
| `#loading-fill` | `main.js` — progress bar width |
| `#loading-text` | `main.js` — status text |

### Title Screen
| ID | Used By |
|---|---|
| `#btn-continue` | `TitleScreen.js` — click to continue |
| `#btn-new-game` | `TitleScreen.js` — click for new game |
| `#modal-new-game` | `TitleScreen.js` — confirmation modal |
| `#btn-confirm-new-game` | `TitleScreen.js` — confirm delete |
| `#btn-cancel-new-game` | `TitleScreen.js` — cancel |

### Hub Screen
| ID | Used By |
|---|---|
| `#hub-gold` | `HubScreen.js` — gold display |
| `#hub-gems` | `HubScreen.js` — gems display |
| `#hub-current-floor` | `HubScreen.js` — floor number |
| `#hub-highest-floor` | `HubScreen.js` — max floor |
| `#hub-hero-count` | `HubScreen.js` — hero count |
| `#hub-total-summons` | `HubScreen.js` — summon count |
| `#btn-tower` | `HubScreen.js` — navigate to tower |
| `#btn-roster` | `HubScreen.js` — navigate to roster |
| `#btn-summon` | `HubScreen.js` — navigate to summon |
| `#btn-settings` | `HubScreen.js` — navigate to settings |

### Tower Select Screen
| ID | Used By |
|---|---|
| `#tower-list` | `TowerSelectScreen.js` — floor tile container |
| `#tower-progress-info` | `TowerSelectScreen.js` — progress text |

### Party Select Screen
| ID | Used By |
|---|---|
| `#party-floor-name` | `PartySelectScreen.js` — floor name text |
| `#party-floor-power` | `PartySelectScreen.js` — recommended power |
| `#party-floor-info` | `PartySelectScreen.js` — boss/normal label |
| `#party-slots` | `PartySelectScreen.js` — slot container (delegated click) |
| `#party-roster` | `PartySelectScreen.js` — hero list container |
| `#party-power-compare` | `PartySelectScreen.js` — power bar |
| `#btn-enter-combat` | `PartySelectScreen.js` — enter combat button |

### Roster Screen
| ID | Used By |
|---|---|
| `#roster-grid` | `RosterScreen.js` — hero card grid (delegated click) |
| `#roster-count` | `RosterScreen.js` — hero count text |
| `#roster-sort` | `RosterScreen.js` — sort `<select>` |
| `#roster-order` | `RosterScreen.js` — order `<select>` |
| `#roster-filter-rarity` | `RosterScreen.js` — rarity filter `<select>` |
| `#roster-filter-class` | `RosterScreen.js` — class filter `<select>` |
| `#roster-filter-element` | `RosterScreen.js` — element filter `<select>` |
| `#modal-inspect-overlay` | `RosterScreen.js` — inspect modal overlay |
| `#modal-inspect-content` | `RosterScreen.js` — inspect modal body |
| `#modal-inspect-close` | `RosterScreen.js` — close button |

### Summon Screen
| ID | Used By |
|---|---|
| `#summon-gold` | `SummonScreen.js` — gold display |
| `#summon-gems` | `SummonScreen.js` — gems display |
| `#summon-pity4` | `SummonScreen.js` — 4★ pity counter |
| `#summon-pity5` | `SummonScreen.js` — 5★ pity counter |
| `#summon-total` | `SummonScreen.js` — total summons |
| `#btn-summon-single` | `SummonScreen.js` — single summon |
| `#btn-summon-multi` | `SummonScreen.js` — multi summon |
| `#summon-result` | `SummonScreen.js` — result cards container |

### Combat Screen
| ID | Used By |
|---|---|
| `#combat-battlefield` | `CombatRenderer.js` — parent for pools |
| `#combat-heroes` | `CombatRenderer.js` — hero portrait container |
| `#combat-enemies` | `CombatRenderer.js` — enemy portrait container |
| `#combat-initiative` | `CombatRenderer.js` — initiative area |
| `#combat-master-skills` | `CombatRenderer.js` — MS button container |
| `#combat-speed` | `CombatScreen.js` — speed toggle |
| `#combat-pause` | `CombatScreen.js` — pause toggle |
| `#ms-heal` | `CombatScreen.js` — heal master skill |
| `#ms-buff` | `CombatScreen.js` — buff master skill |
| `#ms-retreat` | `CombatScreen.js` — retreat master skill |

### Victory Screen
| ID | Used By |
|---|---|
| `#victory-floor` | `VictoryScreen.js` — floor number text |
| `#victory-reward-gold` | `VictoryScreen.js` — gold reward |
| `#victory-reward-gems` | `VictoryScreen.js` — gem reward |
| `#victory-reward-exp` | `VictoryScreen.js` — XP reward |
| `#victory-first-clear` | `VictoryScreen.js` — first clear label |
| `#victory-survivors` | `VictoryScreen.js` — survivor list |
| `#btn-next-floor` | `VictoryScreen.js` — next floor button |
| `#btn-victory-hub` | `VictoryScreen.js` — return to hub |

### Defeat Screen
| ID | Used By |
|---|---|
| `#defeat-floor` | `DefeatScreen.js` — floor number |
| `#defeat-fallen` | `DefeatScreen.js` — fallen list |
| `#defeat-survivors` | `DefeatScreen.js` — survivor list |
| `#defeat-wipe-warning` | `DefeatScreen.js` — total wipe warning |
| `#defeat-checkbox` | `DefeatScreen.js` — confirmation checkbox |
| `#btn-defeat-continue` | `DefeatScreen.js` — continue button |

### Global
| ID | Used By |
|---|---|
| `#toast` | `SummonScreen.js` — error notifications |
| `#app` | `index.html` — root container |

---

## Data Attributes — Do Not Change

| Attribute | Used On | Used By | Value |
|---|---|---|---|
| `data-ms` | Master Skill buttons | `CombatRenderer.js` | `"heal"`, `"buff"`, `"retreat"` |
| `data-remove` | Slot remove button | `PartySelectScreen.js` | slot index (number) |
| `data-slot` | Party slot element | `PartySelectScreen.js` | slot index (number) |
| `data-uid` | Hero card/list item | `PartySelectScreen.js`, `RosterScreen.js`, `HeroCard.js` | hero UID string |
| `data-floorId` | Tower tile | `TowerSelectScreen.js` | floor ID (number) |
| `data-rarity` | Summon pool label | `SummonScreen.js` | rarity (1-5) |
| `data-id` | Combat portrait | `CombatRenderer.js` (set dynamically) | combatant ID |
| `data-role` | Combat portrait | `CombatRenderer.js` (set dynamically) | role string |

---

## JavaScript-Queried Class Names — Do Not Change

These classes are used by `querySelector` / `querySelectorAll` / `classList` in JavaScript.

| Class | Used In | Purpose |
|---|---|---|
| `.screen` | `NavigationSystem.js` | Screen container base |
| `.screen.active` | `NavigationSystem.js` | Currently visible screen |
| `.screen.exit` | `NavigationSystem.js` | Exiting screen (CSS transition) |
| `.hidden` | `main.js`, `ScreenManager.js`, `SummonScreen.js` | Visibility toggle |
| `.top-bar__back` | Multiple screen controllers | Back navigation button |
| `.top-bar__title` | `PlaceholderScreen.js` | Screen title text |
| `.js-debug-action` | `PlaceholderScreen.js` | Debug button (safe to remove) |
| `.hero-card` | `RosterScreen.js` | Compact hero card (delegated click) |
| `.party-slot` | `PartySelectScreen.js` | Slot element (delegated click) |
| `.party-slot--selected` | `PartySelectScreen.js` | Currently selected slot |
| `.party-hero` | `PartySelectScreen.js` | Hero in roster list |
| `.party-hero--inactive` | `PartySelectScreen.js` | Hero already in party |
| `.party-slot__remove` | `PartySelectScreen.js` | Remove button (closest lookup) |
| `.tower-tile` | `TowerSelectScreen.js` | Floor tile (base class) |
| `.tower-tile--boss` | `TowerSelectScreen.js` | Boss floor styling |
| `.tower-tile--locked` | `TowerSelectScreen.js` | Locked floor |
| `.tower-tile--cleared` | `TowerSelectScreen.js` | Cleared floor |
| `.tower-tile--current` | `TowerSelectScreen.js` | Current floor |
| `.summon-pool-rarity` | `SummonScreen.js` | Pool hero count display |
| `.summon-result-card` | `SummonScreen.js` | Summon result card |
| `.summon-rarity-{1-5}` | `SummonScreen.js` | Result card rarity border |
| `.combatant` | `CombatRenderer.js` | Portrait base |
| `.combatant--acting` | `CombatRenderer.js` | Active combatant highlight |
| `.combatant--hit` | `CombatRenderer.js` | Damage flash (CSS animation) |
| `.combatant--crit` | `CombatRenderer.js` | Crit flash (CSS animation) |
| `.combatant--healed` | `CombatRenderer.js` | Heal glow (CSS animation) |
| `.combatant--dead` | `CombatRenderer.js` | Death grayscale |
| `.combatant--hero` | `CombatRenderer.js` | Hero side |
| `.combatant--enemy` | `CombatRenderer.js` | Enemy side |
| `.combatant__name` | `CombatRenderer.js` | Name label |
| `.combatant__hp-fill` | `CombatRenderer.js` | HP bar fill width |
| `.combatant__hp-text` | `CombatRenderer.js` | HP text |
| `.combat-dmg-num` | `CombatRenderer.js` | Floating damage number |
| `.combat-dmg-num--damage` | `CombatRenderer.js` | Damage variant (red) |
| `.combat-dmg-num--heal` | `CombatRenderer.js` | Heal variant (green) |
| `.combat-dmg-num--crit` | `CombatRenderer.js` | Crit variant (gold) |
| `.combat-dmg-num--dot` | `CombatRenderer.js` | DOT variant (yellow) |
| `.combat-effect` | `CombatRenderer.js` | Particle effect |
| `.pooled` | `CombatRenderer.js` | Hidden pooled element |
| `.ms-count` | `CombatRenderer.js` | Master skill remaining count |
| `.modal-overlay` | `TitleScreen.js`, `RosterScreen.js` | Modal backdrop |
| `.modal-overlay.active` | `TitleScreen.js`, `RosterScreen.js` | Visible modal |
| `.defeat-hero` | `DefeatScreen.js` | Fallen/survivor entry |
| `.defeat-hero--fallen` | `DefeatScreen.js` | Fallen hero styling |
| `.defeat-hero--alive` | `DefeatScreen.js` | Survivor styling |

---

## Event Listeners — Do Not Remove

These JavaScript event listeners are attached to specific elements. You can wrap or restructure the elements, but the listeners must still fire on the correct interaction.

| Element | Event | Action |
|---|---|---|
| `#btn-continue` | click | `navigation.goTo('hub')` |
| `#btn-new-game` | click | Show new game modal |
| `#btn-confirm-new-game` | click | Reset save + go to hub |
| `#btn-cancel-new-game` | click | Close modal |
| `#btn-tower` | click | `navigation.goTo('tower-select')` |
| `#btn-roster` | click | `navigation.goTo('roster')` |
| `#btn-summon` | click | `navigation.goTo('summon')` |
| `#btn-settings` | click | `navigation.goTo('settings')` |
| `#btn-enter-combat` | click | Validate + save party + navigate to combat |
| `#btn-next-floor` | click | `navigation.goTo('tower-select')` |
| `#btn-victory-hub` | click | `resetPartySelect()` + `navigation.goTo('hub')` |
| `#btn-defeat-continue` | click | `resetPartySelect()` + `navigation.goTo('hub')` |
| `#btn-summon-single` | click | `SummonSystem.singleSummon()` |
| `#btn-summon-multi` | click | `SummonSystem.multiSummon()` |
| `#combat-speed` | click | Cycle 1×→2×→3×→1× |
| `#combat-pause` | click | Toggle pause |
| `#ms-heal` | click | `engine.useMasterSkill('heal')` |
| `#ms-buff` | click | `engine.useMasterSkill('buff')` |
| `#ms-retreat` | click | `engine.useMasterSkill('retreat')` |
| `#modal-inspect-close` | click | Close inspect modal |
| `#modal-inspect-overlay` | click (on backdrop) | Close inspect modal |
| `#defeat-checkbox` | change | Enable/disable continue button |
| `#roster-grid` | click (delegated) | Open inspect modal for tapped card |
| `#party-slots` | click (delegated) | Assign/remove hero |
| `#roster-sort`, `#roster-order`, `#roster-filter-*` | change | Re-render roster |
| `.top-bar__back` | click | `navigation.back()` |
| Tower tiles | click | `navigation.goTo('party-select', { floorId })` |
| Party hero cards | click | Assign hero to selected slot |
| Slot remove buttons | click | Remove hero from slot |
| `document` | visibilitychange | Auto-save |
| `window` | beforeunload | Auto-save |

---

## Required HTML Structure

The screen container pattern is required. NavigationSystem uses it.

```html
<div id="screen-{name}" class="screen">
  <!-- JavaScript queries this for screen transitions -->
  <!-- class="active" = visible, class="exit" = leaving (300ms) -->
  
  <div class="top-bar">
    <button class="top-bar__back" aria-label="Back to ...">
      &larr;  <!-- JavaScript queries this for back navigation -->
    </button>
    <span class="top-bar__title">
      <!-- JavaScript sets this in some screens -->
    </span>
  </div>
  
  <div class="screen-content">
    <!-- Scrollable content area -->
  </div>
</div>
```

The `#app` container must remain as the root.

---

## Combat Screen — Special Rules

The combat screen is the most DOM-intensive. The renderer creates portraits dynamically and uses object pools.

### CombatRenderer Creates These Elements Dynamically:

```html
<!-- Portrait (created per combatant in CombatRenderer._createPortrait) -->
<div class="combatant combatant--hero" data-id="{id}" data-role="{role}">
  <div class="combatant__portrait"><span class="combatant__icon">⚔️</span></div>
  <div class="combatant__info">
    <div class="combatant__name">{name}</div>
    <div class="combatant__hp-container">
      <div class="combatant__hp-bg">
        <div class="combatant__hp-fill" id="hp-{id}"></div>
      </div>
      <span class="combatant__hp-text" id="hp-text-{id}">{current}/{max}</span>
    </div>
  </div>
</div>
```

**Rules for combat screen redesign:**
- `#combat-heroes` and `#combat-enemies` must exist as containers for portrait elements.
- `#combat-battlefield` must exist as the positioned parent for floating damage numbers and effects.
- `.combatant__hp-fill` width percentage is set by `CombatRenderer._applyHpBar()` via `element.style.width`.
- `.combatant` elements are created and destroyed per battle — do not hardcode them in HTML.
- `.combat-dmg-num` and `.combat-effect` elements are pooled — they are created once and recycled.
- Master Skill buttons must have `data-ms` attributes with values `"heal"`, `"buff"`, `"retreat"`.
- Each MS button must contain a `.ms-count` element for the remaining uses display.
- `.pooled` class hides pooled elements (`display: none !important`).

### Combat CSS Animations

These animations are triggered by JavaScript adding/removing classes. The CSS defines the keyframes — you can restyle them but keep the animation names:

```css
@keyframes combatFlash {}    /* .combatant--hit class */
@keyframes combatCrit {}     /* .combatant--crit class */
@keyframes combatHeal {}     /* .combatant--healed class */
@keyframes dmgFloat {}       /* .combat-dmg-num elements */
@keyframes effectBurst {}    /* .combat-effect elements */
@keyframes summonReveal {}   /* .summon-result-card elements */
```

---

## CSS Design Tokens — Use These

All CSS custom properties are in `css/variables.css`. Do not hardcode colors, spacing, fonts, or shadows.

```css
/* Spacing:  var(--space-{0,1,2,3,4,5,6,8,10,12,16,20,24}) */
/* Text:     var(--text-{xs,sm,base,lg,xl,2xl,3xl,4xl,5xl}) */
/* Font:     var(--font-family-{base,mono,display}) */
/* Weight:   var(--font-weight-{normal,medium,semibold,bold,black}) */
/* Color:    var(--color-{bg,text,gold,success,warning,danger,info,rarity-{1-5},element_*}) */
/* Radius:   var(--radius-{none,sm,md,lg,xl,2xl,full}) */
/* Shadow:   var(--shadow-{sm,md,lg,xl,gold,danger}) */
/* Duration: var(--duration-{instant,fast,normal,slow,dramatic}) */
/* Ease:     var(--ease-{default,in,out,elastic,dramatic}) */
/* Z-index:  var(--z-{bg,content,floating,modal,toast,loading,critical}) */
/* Icon:     var(--icon-{xs,sm,md,lg,xl,2xl}) */
/* Touch:    var(--touch-target-min) = 44px */
```

---

## Accessibility Requirements

These must be maintained in any redesign:

| Requirement | Implementation |
|---|---|
| Color contrast | All text: WCAG AA 4.5:1 minimum. `--color-text-muted: #808090` on `#12121a` passes. |
| Color independence | Rarity must be indicated by stars AND color, not color alone. |
| Touch targets | All interactive elements minimum 44×44px (`--touch-target-min`). |
| Focus ring | `:focus-visible` with 2px `--color-gold` outline. |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` must zero out animation/transition durations. |
| Screen reader | `aria-label` on all icon-only buttons. `aria-live` regions for dynamic content. |
| Keyboard nav | Tab order must be logical. Enter/Space to activate. Escape to close modals. |
| Safe areas | `env(safe-area-inset-*)` on bottom-anchored elements. |

---

## Target Device

| Property | Value |
|---|---|
| Device | Samsung Galaxy A34 |
| Resolution | 2340 × 1080 |
| Orientation | **Landscape only** |
| Aspect ratio | ~19.5:9 |
| Input | Touch (one-thumb), mouse, controller |

**This is a landscape-only game.** Do not design for portrait. Do not build responsive layouts that adapt to portrait. The game will never be viewed in portrait orientation.

---

## Layout Philosophy

Use the extra horizontal space (2340px) for:

- **Persistent side panels** — navigation, currency, status always visible
- **Split layouts** — hero list on left, details on right; slots on left, roster on right
- **Dashboard-style hubs** — show all key info at once without scrolling
- **Horizontal information flow** — read left-to-right, not top-to-bottom
- **Larger battlefield** — more room for combatant portraits and animations
- **Less scrolling** — prefer side-by-side content over stacked content

Avoid:

- Vertical stacking of cards (stretch them horizontally instead)
- Long scrollable feeds (use the horizontal space for pagination or side panels)
- Portrait-first grid layouts rotated sideways (redesign specifically for landscape)
- Top-to-bottom navigation (use left sidebar or horizontal tabs)

### Example: Hub Screen in Landscape

```
+------------------------------------------------------------+
│ Gold: 1,230    Gems: 45     Floor 7    Heroes: 5/12       │
+----------------------------+-------------------------------+
│                            │                               │
│      Tower Artwork         │  Current Progress             │
│      (castle spire)        │  ─────────────────           │
│                            │  Highest Floor: 7            │
│                            │  Party Power: 2,450          │
│                            │  Alive Heroes: 5             │
│                            │  Total Summons: 23           │
│                            │                               │
+----------------------------+-------------------------------+
│ [Tower]  [Roster]  [Summon]  [Memorial]  [Settings]       │
+------------------------------------------------------------+
```

This uses the wide format for:
- A permanent left panel with navigation + artwork
- A right panel showing detailed metrics
- A bottom action bar that doesn't scroll away

Do not revert to the portrait-dashboard pattern of:
```
Stat  Stat
Stat  Stat
Button
Button
Button
Button
```

---

## Responsive Breakpoints

```css
/* Primary target: 2340 × 1080 landscape (no media query needed) */
/* Fallback: any landscape viewport ≥ 720px wide */
/* Minimum supported: 720px wide (older tablets in landscape) */
```

The game does not support portrait orientations. The `#app` container should fill the full viewport width in landscape. Remove the `max-width: 480px` constraint — use the full screen.

---

## What You Can Safely Redesign

Everything visual:
- Colors, gradients, backgrounds
- Typography, font choices (keep the token system)
- Spacing, layout, grid
- Card shapes, borders, shadows
- Button styles, hover states
- Animations (keep the class names and keyframe names)
- Modal designs
- Screen transitions
- Hero portraits (currently CSS gradients with emoji — replace with real art)
- Floor tile designs
- Party slot designs
- Combat battlefield layout
- Victory/Defeat screen layout

---

## What Must Remain Untouched

- **All DOM IDs** listed in this document.
- **All data-* attributes** listed in this document.
- **All JavaScript-queried class names** listed in this document.
- **The screen container pattern** (`#screen-{name} > .screen`).
- **The `#app` root container.**
- **All event listener bindings** (you can move the element, but the ID must resolve).
- **Combat object pool classes** (`.pooled`, `.combat-dmg-num`, `.combat-effect`).
- **CSS custom property names** in `css/variables.css` (change values, not names).
- **Animation keyframe names** (`combatFlash`, `combatCrit`, `combatHeal`, `dmgFloat`, `effectBurst`, `summonReveal`).
- **`@media (prefers-reduced-motion)` rule**.
- **`env(safe-area-inset-*)` usage** on bottom-anchored elements.

---

## Testing After Redesign

1. Every screen must render without `getElementById` returning `null` (check console).
2. Navigation between all screens works.
3. Summon → hero appears in roster.
4. Party select → assign heroes, power updates, enter combat.
5. Combat → portraits render, HP bars update, damage numbers float.
6. Victory → rewards display, next floor works.
7. Defeat → checkbox enables button, continue returns to hub.
8. `prefers-reduced-motion` disables animations.
9. Tab navigation reaches all interactive elements.
10. Touch targets are minimum 44px.
11. **Landscape check:** No content is cut off at the bottom of the screen (2340×1080).
12. **Landscape check:** All screens work without vertical scrolling (content fits in viewport height).
13. **Landscape check:** No layout assumes portrait aspect ratio (avoid tall skinny cards).
14. **Landscape check:** Side panels or split layouts are used where information fits horizontally.
