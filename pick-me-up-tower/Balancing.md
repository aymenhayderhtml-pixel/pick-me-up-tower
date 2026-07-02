# Balancing — Pick Me Up, Infinite Gacha: Tower Prototype

All values are data-driven via `data/*.json` files. No hardcoded balance values in engine code.

---

## Currency Economy

| Currency | Source | Sink | Starting Amount |
|---|---|---|---|
| **Gold** | Floor clears, boss floors | Single summon (100g) | 300 |
| **Gems** | Boss floors, first clears | Multi summon (300 gems for 10+1) | 50 |

### Gold per Floor

```
Normal floor:    floor_number × 100     (replay: × 0.5)
  Floor 1:  100g     Floor 11: 1,100g     Floor 21: 2,100g
  Floor 5:  500g     Floor 15: 1,500g     Floor 25: 2,500g

Boss floor (×3 of normal):
  Floor 5:  1,500g   Floor 15: 4,500g     Floor 25: 7,500g
  Floor 10: 3,000g   Floor 20: 6,000g     Floor 30: 9,000g

First clear bonus: ×2 (so Floor 1 first clear = 200g)
Replay: ×0.5 (so Floor 1 replay = 50g)
```

### Gem per Floor

```
Normal floor:     0-5 gems (occasional)
Boss floor:       30-100 gems (guaranteed)

Floor 5:  30gems   Floor 15: 50gems    Floor 25: 75gems
Floor 10: 40gems   Floor 20: 60gems    Floor 30: 100gems

First clear bonus: ×2 (Floor 5 first clear = 60 gems)
```

### Summon Affordability

```
Single summon:  100 gold ≈ 1-2 normal floors
Multi summon:   300 gems ≈ 3-6 boss floors
Economy target: player can afford 1 summon every 2-3 floors
```

---

## XP Curves

### Hero XP to Level

```
Formula: XP_required(level) = 50 + (level - 1) × 25

Level  1→2:    50 XP
Level  2→3:    75 XP
Level  3→4:   100 XP
Level 10→11:  275 XP
Level 20→21:  525 XP
Level 50→51: 1,275 XP
Level 99→100: 2,525 XP

Max level: 100
```

### XP per Floor Clear

```
Normal floor:   50 × floor_number per surviving hero
  Floor 1:   50 XP     Floor 15: 750 XP     Floor 30: 1,500 XP

Boss floor:   150 × floor_number per surviving hero
  Floor 5:   750 XP    Floor 20: 3,000 XP   Floor 30: 4,500 XP

First clear: ×2
Replay: ×0.5
```

### Estimated Leveling Pace

```
Reaching level 10 from 1:  ~500 XP total
This requires clearing ~8 normal floors with full survivor party.
Reaching level 20 from 10: ~2,000 XP total
Reaching level 50 from 1:  ~30,000 XP total (requires floor 20+ grinding)
```

---

## Gacha Rates

### Standard Summon (from `data/gacha-rates.json`)

| Rarity | Weight | Pull Rate | Avg Pulls to Get One |
|---|---|---|---|
| 1★ | 0.50 | 50% | 2 |
| 2★ | 0.30 | 30% | 3.3 |
| 3★ | 0.15 | 15% | 6.7 |
| 4★ | 0.04 | 4% | 25 |
| 5★ | 0.01 | 1% | 100 |

### Pity System

| Rarity | Interval | Behavior |
|---|---|---|
| 4★ | 50 summons | If no 4★+ in 50 pulls, next pull is guaranteed 4★+ |
| 5★ | 100 summons | If no 5★ in 100 pulls, next pull is guaranteed 5★ |

Pity counters reset on hit (when a pull at or above the threshold rarity occurs).

### Multi Summon (10+1)

Costs 300 gems. Pulls 10 heroes with standard rates, then 1 bonus hero:
- 90% chance of 4★
- 10% chance of 5★

---

## Hero Stats

### Base Stats by Rarity

Rarity multiplier: `1 + (rarity - 1) × 0.3`

```
1★: 1.0× base
2★: 1.3× base
3★: 1.7× base
4★: 2.3× base
5★: 3.0× base
```

### Stat Growth per Level

Each template defines its own growth rates. Example ranges:

| Class | HP/level | ATK/level | DEF/level | SPD/level |
|---|---|---|---|---|
| Warrior | 4-6 | 4-6 | 2-3 | 3-4 |
| Knight | 8-10 | 2-4 | 3-4 | 2-3 |
| Mage | 3-5 | 5-8 | 1-2 | 3-5 |
| Cleric | 4-6 | 3-4 | 2-3 | 2-3 |
| Rogue | 3-5 | 4-6 | 1-2 | 5-7 |

### Power Rating (Display Only)

```
power = hp + atk × 2 + def × 1.5 + spd
```

Combat never uses Power. Only for floor recommendation comparisons.

---

## Floor Scaling (30 Floors)

### Difficulty Multiplier

| Floors | Multiplier | Description |
|---|---|---|
| 1-5 | 1.0× | Tutorial phase |
| 6-10 | 1.5× | Gentle ramp |
| 11-15 | 2.2× | First major spike |
| 16-20 | 3.0× | Requires good party |
| 21-25 | 4.5× | Very hard |
| 26-30 | 6.5× | Brutal |

Boss floors: additional ×1.5 on top of range multiplier.

### Recommended Power by Floor

```
Floor  1:    100      Floor 11:    700      Floor 21:  3,500
Floor  2:    120      Floor 12:    850      Floor 22:  4,000
Floor  3:    150      Floor 13:  1,000      Floor 23:  4,500
Floor  4:    180      Floor 14:  1,200      Floor 24:  5,000
Floor  5:    250(B)   Floor 15:  1,500(B)   Floor 25:  6,000(B)
Floor  6:    300      Floor 16:  1,800      Floor 26:  7,000
Floor  7:    350      Floor 17:  2,000      Floor 27:  8,000
Floor  8:    400      Floor 18:  2,200      Floor 28:  9,000
Floor  9:    450      Floor 19:  2,500      Floor 29: 10,000
Floor 10:    600(B)   Floor 20:  3,000(B)   Floor 30: 12,000(B)
```

(B) = Boss floor

---

## Reward Tables

### Normal Floor Rewards

```
Gold: floor_number × 100
EXP:  floor_number × 50 per surviving hero
Gems: 5 (occasional, ~30% chance on floors 5+)
```

### Boss Floor Rewards

```
Gold: floor_number × 300
EXP:  floor_number × 150 per surviving hero
Gems: floor 5: 30, floor 10: 40, floor 15: 50, floor 20: 60, floor 25: 75, floor 30: 100
```

### First Clear Bonus

All rewards doubled (`×2`). Additional gem bonus on boss floors.

### Replay Reduction

All rewards halved (`×0.5`). Gems are not reduced on replay.

---

## Catch-Up Mechanics

### Total Party Wipe Recovery

Trigger: All heroes are dead (`aliveHeroes.length === 0` AND `roster.length > 0`).

Effect: The next standard summon roll is forced to at least 3★. The roll is computed as:
```
if (rolledRarity < 3 && aliveCount === 0 && hasHistory) return 3;
```

This applies once. After the summon, normal rates resume. The catch-up makes it possible to recover from a total wipe without a new save.

---

## Combat Formulas

### Initiative (Turn Order)
```
interval = max(50ms, 1000 / combatant.spd)
nextActionAt = currentTime + interval
```

### Damage Calculation
```
base = attacker.atk × skill.powerScale
mitigated = max(1, base - defender.def × 0.5)
variance = mitigated × random(0.9, 1.1)
final = max(1, round(variance))
```

### Critical Hits
```
critChance = 0.05 + (attacker.spd × 0.001)    // 5% base + SPD scaling
critDamage = final × 1.5
```

### Master Skills
```
Heal:    Restore 30% max HP to lowest % HP hero     (3 uses)
Buff:    +50% ATK for 3 turns to all heroes          (2 uses)
Retreat: Flee battle, no rewards, heroes survive     (1 use)
```
