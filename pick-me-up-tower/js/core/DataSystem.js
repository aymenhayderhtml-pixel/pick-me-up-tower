/**
 * DataSystem — static game data loader.
 *
 * Loads all JSON configuration files at startup.
 * After load, the system is read-only — all data is exposed through
 * getter methods. No mutations allowed.
 */
class DataSystem {
  constructor() {
    this._data = {};
    this._loaded = false;
  }

  /** Load all config files in parallel. */
  async init() {
    const configs = [
      { key: 'heroTemplates', path: 'data/hero-templates.json' },
      { key: 'enemyTemplates', path: 'data/enemy-templates.json' },
      { key: 'floorConfigs', path: 'data/floor-configs.json' },
      { key: 'skillTemplates', path: 'data/skill-templates.json' },
      { key: 'gachaRates', path: 'data/gacha-rates.json' },
      { key: 'dropTables', path: 'data/drop-tables.json' },
    ];

    const loaders = configs.map(async cfg => {
      try {
        const data = await this._loadJSON(cfg.path);
        this._data[cfg.key] = data;
      } catch (err) {
        console.warn(`[DataSystem] Failed to load ${cfg.path}: ${err.message}`);
        this._data[cfg.key] = this._defaultFor(cfg.key);
      }
    });

    await Promise.all(loaders);

    this._loaded = true;
    return this;
  }

  get loaded() {
    return this._loaded;
  }

  // ── Template getters ──

  heroTemplates() {
    return this._data.heroTemplates || [];
  }

  heroTemplate(id) {
    return this._data.heroTemplates?.find(t => t.id === id) || null;
  }

  enemyTemplates() {
    return this._data.enemyTemplates || [];
  }

  enemyTemplate(id) {
    return this._data.enemyTemplates?.find(t => t.id === id) || null;
  }

  floorConfigs() {
    return this._data.floorConfigs || [];
  }

  floorConfig(id) {
    return this._data.floorConfigs?.find(f => f.id === id) || null;
  }

  skillTemplates() {
    return this._data.skillTemplates || [];
  }

  skillTemplate(id) {
    return this._data.skillTemplates?.find(s => s.id === id) || null;
  }

  gachaRates() {
    return this._data.gachaRates || { standard: { weights: { 1: 0.5, 2: 0.3, 3: 0.15, 4: 0.04, 5: 0.01 } } };
  }

  dropTables() {
    return this._data.dropTables || [];
  }

  // ── Private ──

  async _loadJSON(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${path}`);
    return response.json();
  }

  _defaultFor(key) {
    switch (key) {
      case 'heroTemplates': return [];
      case 'enemyTemplates': return [];
      case 'floorConfigs': return [];
      case 'skillTemplates': return [];
      case 'gachaRates': return { standard: { weights: { 1: 0.5, 2: 0.3, 3: 0.15, 4: 0.04, 5: 0.01 } } };
      case 'dropTables': return [];
      default: return {};
    }
  }
}

export const dataSystem = new DataSystem();
