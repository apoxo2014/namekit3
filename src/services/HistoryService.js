/**
 * HistoryService - Manage name generation history in localStorage
 */

const STORAGE_KEY = 'namekit_history';
const MAX_ENTRIES = 50;

class HistoryService {
  constructor() {
    this.isAvailable = this.checkAvailability();
  }

  /**
   * Check if localStorage is available
   * @returns {boolean}
   */
  checkAvailability() {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('localStorage not available:', e);
      return false;
    }
  }

  /**
   * Save a generation to history
   * @param {Object} generation - Generation data
   * @returns {boolean} Success status
   */
  save(generation) {
    if (!this.isAvailable) return false;

    try {
      const history = this.getAll();
      
      // Add new entry with timestamp and ID
      const entry = {
        id: this.generateId(),
        timestamp: new Date().toISOString(),
        criteria: generation.criteria,
        names: generation.names
      };

      // Add to beginning of array (newest first)
      history.unshift(entry);

      // Enforce limit
      if (history.length > MAX_ENTRIES) {
        history.splice(MAX_ENTRIES);
      }

      // Save to localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      return true;
    } catch (error) {
      console.error('Failed to save history:', error);
      return false;
    }
  }

  /**
   * Get all history entries
   * @returns {Array} Array of generation objects
   */
  getAll() {
    if (!this.isAvailable) return [];

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load history:', error);
      // If corrupted, clear and start fresh
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  }

  /**
   * Get single entry by ID
   * @param {string} id
   * @returns {Object|null}
   */
  getById(id) {
    const history = this.getAll();
    return history.find(entry => entry.id === id) || null;
  }

  /**
   * Delete entry by ID
   * @param {string} id
   * @returns {boolean} Success status
   */
  delete(id) {
    if (!this.isAvailable) return false;

    try {
      const history = this.getAll();
      const filtered = history.filter(entry => entry.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to delete history entry:', error);
      return false;
    }
  }

  /**
   * Clear all history
   * @returns {boolean} Success status
   */
  clearAll() {
    if (!this.isAvailable) return false;

    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Failed to clear history:', error);
      return false;
    }
  }

  /**
   * Get history count
   * @returns {number}
   */
  count() {
    return this.getAll().length;
  }

  /**
   * Generate unique ID
   * @returns {string}
   */
  generateId() {
    return 'hist_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

// Export singleton instance
export const historyService = new HistoryService();
