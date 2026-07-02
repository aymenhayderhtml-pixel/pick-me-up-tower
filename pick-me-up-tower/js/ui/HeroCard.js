/**
 * HeroCard — renders compact and detailed hero views.
 *
 * Compact: grid card for roster lists (name, level, rarity, class, element).
 * Detailed: full hero inspection with stats, skills, history.
 *
 * All visuals are CSS-based — no image assets required.
 */
import { ScreenManager } from './ScreenManager.js';
import { HeroSystem } from '../systems/HeroSystem.js';
import { dataSystem } from '../core/DataSystem.js';

const RARITY_STARS = { 1: '★', 2: '★★', 3: '★★★', 4: '★★★★', 5: '★★★★★' };
const ELEMENT_ICONS = { fire: '🔥', water: '💧', wind: '🌪', earth: '🪨', light: '✨', dark: '🌑' };
const ROLE_LABELS = { Tank: '🛡️', DPS: '⚔️', Healer: '💚', Support: '🔮' };

function getSkillTemplate(tpl) {
  return dataSystem.skillTemplate(tpl);
}

export class HeroCard {
  /** Render a compact hero card element. Returns a DOM element. */
  static compact(hero) {
    const tpl = HeroSystem.getTemplate(hero);
    if (!tpl) return document.createElement('div');

    const card = ScreenManager.create('button', {
      className: 'hero-card',
      dataset: { uid: hero.uid },
      'aria-label': `${hero.name}, Level ${hero.level}, ${tpl.rarity}-star ${tpl.class}`,
    });
    card.style.setProperty('--rarity-color', `var(--color-rarity-${tpl.rarity})`);

    card.innerHTML = `
      <div class="hero-card__header">
        <span class="hero-card__element">${ELEMENT_ICONS[tpl.element] || ''}</span>
        <span class="hero-card__class">${tpl.class}</span>
      </div>
      <div class="hero-card__avatar" style="background:var(--color-${tpl.element})">
        ${ROLE_LABELS[tpl.role] || '?'}
      </div>
      <div class="hero-card__body">
        <div class="hero-card__name">${hero.name}</div>
        <div class="hero-card__rarity">${RARITY_STARS[tpl.rarity] || ''}</div>
        <div class="hero-card__level">Lv.${hero.level}</div>
      </div>
      <div class="hero-card__hp-bar">
        <div class="hero-card__hp-fill" style="width:${hero.maxHp > 0 ? (hero.currentHp / hero.maxHp * 100) : 0}%"></div>
      </div>
    `;
    return card;
  }

  /** Render a detailed hero view for the inspect modal. Returns a DOM element. */
  static detailed(hero) {
    const tpl = HeroSystem.getTemplate(hero);
    if (!tpl) return document.createElement('div');

    const container = ScreenManager.create('div', { className: 'hero-detail' });
    const hpPct = hero.maxHp > 0 ? Math.round(hero.currentHp / hero.maxHp * 100) : 0;

    const skillsHtml = hero.skills.map(s => {
      const sk = getSkillTemplate(s.templateId);
      return `<div class="hero-detail__skill">
        <div class="hero-detail__skill-name">${sk ? sk.name : s.templateId}</div>
        <div class="hero-detail__skill-desc">${sk ? sk.description : ''}</div>
        <div class="hero-detail__skill-meta">CD: ${sk ? sk.cooldown : '?'}t · ${sk ? sk.damageType : '?'} · ${sk ? sk.targetType : '?'}</div>
      </div>`;
    }).join('');

    container.innerHTML = `
      <div class="hero-detail__header" style="border-left:4px solid var(--color-rarity-${tpl.rarity})">
        <div class="hero-detail__avatar" style="background:var(--color-${tpl.element})">${ROLE_LABELS[tpl.role] || '?'}</div>
        <div class="hero-detail__identity">
          <div class="hero-detail__name">${hero.name}</div>
          <div class="hero-detail__rarity">${RARITY_STARS[tpl.rarity]}</div>
          <div class="hero-detail__tags">
            <span class="hero-detail__tag">${tpl.element}</span>
            <span class="hero-detail__tag">${tpl.class}</span>
            <span class="hero-detail__tag">${tpl.role}</span>
            <span class="hero-detail__tag">${tpl.faction}</span>
          </div>
        </div>
        <div class="hero-detail__level-block">
          <div class="hero-detail__level">Lv.${hero.level}</div>
          <div class="hero-detail__xp">${hero.exp}/${hero.expToLevel} XP</div>
        </div>
      </div>

      <div class="hero-detail__section">
        <div class="hero-detail__section-title">Stats</div>
        <div class="hero-detail__stats">
          <div class="hero-detail__stat">
            <span class="hero-detail__stat-label">HP</span>
            <div class="hero-detail__stat-bar-bg"><div class="hero-detail__stat-bar" style="width:${hpPct}%;background:var(--color-hp-${hpPct > 60 ? 'high' : hpPct > 30 ? 'mid' : 'low'})"></div></div>
            <span class="hero-detail__stat-value">${hero.currentHp}/${hero.maxHp}</span>
          </div>
          <div class="hero-detail__stat"><span class="hero-detail__stat-label">ATK</span><span class="hero-detail__stat-value">${hero.stats.atk}</span></div>
          <div class="hero-detail__stat"><span class="hero-detail__stat-label">DEF</span><span class="hero-detail__stat-value">${hero.stats.def}</span></div>
          <div class="hero-detail__stat"><span class="hero-detail__stat-label">SPD</span><span class="hero-detail__stat-value">${hero.stats.spd}</span></div>
          <div class="hero-detail__stat"><span class="hero-detail__stat-label">Power</span><span class="hero-detail__stat-value">${Math.round(HeroSystem._heroPower(hero))}</span></div>
        </div>
      </div>

      <div class="hero-detail__section">
        <div class="hero-detail__section-title">Skills</div>
        <div class="hero-detail__skills">${skillsHtml}</div>
      </div>

      <div class="hero-detail__section">
        <div class="hero-detail__section-title">Identity</div>
        <div class="hero-detail__identity-grid">
          <div><span>Personality</span> ${tpl.personality}</div>
          <div><span>Style</span> ${tpl.combatStyle}</div>
          <div><span>Faction</span> ${tpl.faction}</div>
          <div><span>Summoned</span> ${new Date(hero.summonDate).toLocaleDateString()}</div>
          ${hero.deathFloor > 0 ? `<div><span>Fell on</span> Floor ${hero.deathFloor}</div>` : ''}
        </div>
        <div style="margin-top:var(--space-2);font-size:var(--text-sm);color:var(--color-text-muted)">
          Floors: ${hero.totalFloorsCleared} · Kills: ${hero.kills}
        </div>
      </div>
    `;
    return container;
  }
}
