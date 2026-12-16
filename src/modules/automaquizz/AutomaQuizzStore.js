/**
 * AutomaQuizzStore.js — Autonomous localStorage player profile database.
 * Uses 'automaquizz_players_db' / 'automaquizz_active_player' and automatically
 * migrates/merges any existing profiles from legacy 'cyber_automata_players_db'.
 */

const DB_KEY = 'automaquizz_players_db';
const ACTIVE_KEY = 'automaquizz_active_player';
const LEGACY_DB_KEY = 'cyber_automata_players_db';
const LEGACY_ACTIVE_KEY = 'cyber_automata_active_player';

export class AutomaQuizzStore {
  constructor() {
    this._migrateLegacyIfNeeded();
  }

  _migrateLegacyIfNeeded() {
    try {
      const hasNew = window.localStorage.getItem(DB_KEY);
      const legacyRaw = window.localStorage.getItem(LEGACY_DB_KEY);
      if (!hasNew && legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        if (parsed && typeof parsed === 'object') {
          window.localStorage.setItem(DB_KEY, JSON.stringify(parsed));
        }
        const legacyActive = window.localStorage.getItem(LEGACY_ACTIVE_KEY);
        if (legacyActive && !window.localStorage.getItem(ACTIVE_KEY)) {
          window.localStorage.setItem(ACTIVE_KEY, legacyActive);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  loadDB() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
      const legacy = window.localStorage.getItem(LEGACY_DB_KEY);
      return legacy ? JSON.parse(legacy) : {};
    } catch {
      return {};
    }
  }

  saveDB(db) {
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }

  getOrCreatePlayer(rawName) {
    const cleanName = (rawName || '').trim() || 'Visitante INF';
    const key = cleanName.toLowerCase();
    const db = this.loadDB();
    if (!db[key]) {
      db[key] = {
        name: cleanName,
        bestScore: 0,
        totalScore: 0,
        bestChain: 0,
        gamesPlayed: 0,
        stickers: [],
      };
      this.saveDB(db);
    }
    try {
      window.localStorage.setItem(ACTIVE_KEY, key);
    } catch {}
    return db[key];
  }

  getActivePlayer() {
    const db = this.loadDB();
    let savedKey = null;
    try {
      savedKey = window.localStorage.getItem(ACTIVE_KEY);
    } catch {}

    if (savedKey && db[savedKey]) return db[savedKey];
    const keys = Object.keys(db);
    if (keys.length > 0) {
      try {
        window.localStorage.setItem(ACTIVE_KEY, keys[0]);
      } catch {}
      return db[keys[0]];
    }
    return this.getOrCreatePlayer('Visitante INF');
  }

  updateActivePlayer(updaterFn) {
    const current = this.getActivePlayer();
    const db = this.loadDB();
    const key = current.name.toLowerCase();
    const profile = db[key] || current;
    updaterFn(profile);
    db[key] = profile;
    this.saveDB(db);
    return profile;
  }
}
