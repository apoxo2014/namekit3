/**
 * DatabaseService - SQLite database management using sql.js
 */

class DatabaseService {
  constructor() {
    this.db = null;
    this.SQL = null;
    this.initialized = false;
  }

  /**
   * Initialize the database
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) return;

    try {
      // Load sql.js from CDN as fallback
      if (!window.initSqlJs) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js';
        document.head.appendChild(script);
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
        });
      }
      
      this.SQL = await window.initSqlJs({
        locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
      });

      // Try to load existing database from IndexedDB
      const existingData = await this.loadFromIndexedDB();
      
      if (existingData) {
        this.db = new this.SQL.Database(existingData);
        console.log('Loaded existing database from IndexedDB');
      } else {
        this.db = new this.SQL.Database();
        await this.initializeSchema();
        console.log('Created new database');
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  /**
   * Initialize database schema
   * @returns {Promise<void>}
   */
  async initializeSchema() {
    try {
      const schemaResponse = await fetch('/src/db/schema.sql');
      const schema = await schemaResponse.text();
      
      this.db.exec(schema);
      console.log('Database schema initialized');
      
      await this.persist();
    } catch (error) {
      console.error('Failed to initialize schema:', error);
      throw error;
    }
  }

  /**
   * Execute a SQL query
   * @param {string} sql - SQL query
   * @param {Array} params - Query parameters
   * @returns {Array} Query results
   */
  query(sql, params = []) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    
    return results;
  }

  /**
   * Execute a SQL statement (INSERT, UPDATE, DELETE)
   * @param {string} sql - SQL statement
   * @param {Array} params - Statement parameters
   * @returns {void}
   */
  exec(sql, params = []) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    stmt.step();
    stmt.free();
  }

  /**
   * Save generation request
   * @param {Object} request - Generation request object
   * @returns {Promise<void>}
   */
  async saveGenerationRequest(request) {
    const sql = `
      INSERT INTO generation_requests 
      (id, timestamp, criteria_json, status, error_message, llm_provider, llm_model, prompt_text, response_time_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    this.exec(sql, [
      request.id,
      request.timestamp,
      JSON.stringify(request.criteria),
      request.status,
      request.errorMessage || null,
      request.llmProvider,
      request.llmModel,
      request.promptText,
      request.responseTime || null
    ]);

    await this.persist();
  }

  /**
   * Update generation request status
   * @param {string} id - Request ID
   * @param {string} status - New status
   * @param {number} responseTime - Response time in ms
   * @param {string} errorMessage - Error message if failed
   * @returns {Promise<void>}
   */
  async updateRequestStatus(id, status, responseTime = null, errorMessage = null) {
    const sql = `
      UPDATE generation_requests 
      SET status = ?, response_time_ms = ?, error_message = ?
      WHERE id = ?
    `;
    
    this.exec(sql, [status, responseTime, errorMessage, id]);
    await this.persist();
  }

  /**
   * Save generated name
   * @param {Object} name - Generated name object
   * @returns {Promise<void>}
   */
  async saveGeneratedName(name) {
    const sql = `
      INSERT INTO generated_names 
      (id, request_id, native_script, romanization, romanization_plain, gender, is_filtered, filter_reason, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    this.exec(sql, [
      name.id,
      name.requestId,
      name.nativeScript,
      name.romanization,
      name.romanizationPlain,
      name.gender,
      name.isFiltered ? 1 : 0,
      name.filterReason || null,
      name.displayOrder
    ]);

    await this.persist();
  }

  /**
   * Get generated names by request ID
   * @param {string} requestId - Request ID
   * @returns {Array} Array of generated names
   */
  getGeneratedNames(requestId) {
    const sql = `
      SELECT * FROM generated_names 
      WHERE request_id = ? AND is_filtered = 0
      ORDER BY display_order
    `;
    
    return this.query(sql, [requestId]);
  }

  /**
   * Persist database to IndexedDB
   * @returns {Promise<void>}
   */
  async persist() {
    if (!this.db) return;

    try {
      const data = this.db.export();
      await this.saveToIndexedDB(data);
    } catch (error) {
      console.error('Failed to persist database:', error);
    }
  }

  /**
   * Save database to IndexedDB
   * @param {Uint8Array} data - Database data
   * @returns {Promise<void>}
   */
  async saveToIndexedDB(data) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('NameGeneratorDB', 1);

      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(['database'], 'readwrite');
        const store = transaction.objectStore('database');
        
        store.put({ id: 'main', data });
        
        transaction.oncomplete = () => {
          db.close();
          resolve();
        };
        
        transaction.onerror = () => reject(transaction.error);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('database')) {
          db.createObjectStore('database', { keyPath: 'id' });
        }
      };
    });
  }

  /**
   * Load database from IndexedDB
   * @returns {Promise<Uint8Array|null>}
   */
  async loadFromIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('NameGeneratorDB', 1);

      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        const db = request.result;
        
        if (!db.objectStoreNames.contains('database')) {
          db.close();
          resolve(null);
          return;
        }

        const transaction = db.transaction(['database'], 'readonly');
        const store = transaction.objectStore('database');
        const getRequest = store.get('main');

        getRequest.onsuccess = () => {
          db.close();
          resolve(getRequest.result ? getRequest.result.data : null);
        };

        getRequest.onerror = () => {
          db.close();
          reject(getRequest.error);
        };
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('database')) {
          db.createObjectStore('database', { keyPath: 'id' });
        }
      };
    });
  }

  /**
   * Clear all data (for testing)
   * @returns {Promise<void>}
   */
  async clearAll() {
    if (this.db) {
      this.db.exec('DELETE FROM generated_names');
      this.db.exec('DELETE FROM generation_requests');
      await this.persist();
    }
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();
