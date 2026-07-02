/**
 * SaveSystem — persistence layer.
 *
 * Handles localStorage serialization with versioning and CRC32 checksum
 * for corruption detection. Provides export/import for manual backup.
 */
import { gameState } from './GameState.js';
import { eventBus } from './EventBus.js';

const STORAGE_KEY = 'pmu_tower_save';
const SAVE_VERSION = '1.0';

class SaveSystem {
  constructor() {
    this._saveTimer = null;
    this._sessionBackup = null;
  }

  /** Save current game state to localStorage. */
  save() {
    try {
      const state = gameState.get();
      const data = {
        version: SAVE_VERSION,
        timestamp: Date.now(),
        checksum: this._checksum(JSON.stringify(state)),
        data: state,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this._sessionBackup = data; // Keep in memory for crash recovery

      eventBus.emit('SAVE_COMPLETED', { timestamp: data.timestamp });
    } catch (err) {
      console.error('[SaveSystem] Save failed:', err);
      eventBus.emit('ERROR_OCCURRED', { type: 'save', message: err.message });
    }
  }

  /** Load game state from localStorage. Returns true if successful. */
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;

      const data = JSON.parse(raw);

      // Validate structure
      if (!data || !data.data || !data.checksum) return false;

      // Version check (simple migration stub)
      if (data.version !== SAVE_VERSION) {
        console.warn(`[SaveSystem] Save version mismatch: ${data.version}`);
        // Future: run migration path
      }

      // Checksum validation
      const computed = this._checksum(JSON.stringify(data.data));
      if (computed !== data.checksum) {
        console.error('[SaveSystem] Checksum mismatch — save corrupted');
        // Try session backup
        if (this._sessionBackup) {
          gameState.hydrate(this._sessionBackup.data);
          return true;
        }
        return false;
      }

      gameState.hydrate(data.data);
      eventBus.emit('SAVE_LOADED', { timestamp: data.timestamp });
      return true;
    } catch (err) {
      console.error('[SaveSystem] Load failed:', err);
      return false;
    }
  }

  /** Delete save data (new game). */
  deleteSave() {
    localStorage.removeItem(STORAGE_KEY);
    this._sessionBackup = null;
    gameState.reset();
    eventBus.emit('SAVE_DELETED');
  }

  /** Export save as a downloadable JSON file. */
  exportSave() {
    const state = gameState.get();
    const data = {
      version: SAVE_VERSION,
      timestamp: Date.now(),
      checksum: this._checksum(JSON.stringify(state)),
      data: state,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pmu_tower_save_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    eventBus.emit('SAVE_EXPORTED');
  }

  /** Import save from an uploaded JSON file. */
  importSave(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (!data || !data.data || !data.checksum) {
            reject(new Error('Invalid save file format'));
            return;
          }

          const computed = this._checksum(JSON.stringify(data.data));
          if (computed !== data.checksum) {
            reject(new Error('Save file checksum mismatch'));
            return;
          }

          gameState.hydrate(data.data);
          this.save(); // Write imported data to localStorage
          eventBus.emit('SAVE_IMPORTED');
          resolve();
        } catch (err) {
          reject(new Error('Failed to parse save file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  /** Schedule an auto-save with debounce. */
  scheduleSave(delay = 2000) {
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      this.save();
      this._saveTimer = null;
    }, delay);
  }

  /**
   * Simple CRC32-like checksum.
   * Not cryptographically secure — just detects accidental corruption.
   */
  _checksum(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
}

export const saveSystem = new SaveSystem();
