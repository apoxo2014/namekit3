/**
 * HistoryView - UI component for displaying saved history
 */

export class HistoryView {
  constructor() {
    this.modal = null;
    this.onDelete = null;
    this.onClearAll = null;
  }

  /**
   * Show history modal
   * @param {Array} entries - History entries
   * @param {Function} onDelete - Callback for delete action
   * @param {Function} onClearAll - Callback for clear all action
   */
  show(entries, onDelete, onClearAll) {
    this.onDelete = onDelete;
    this.onClearAll = onClearAll;
    this.render(entries);
    this.attachEventListeners();
  }

  /**
   * Hide history modal
   */
  hide() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
  }

  /**
   * Render history modal
   * @param {Array} entries
   */
  render(entries) {
    // Remove existing modal if any
    this.hide();

    const modalHTML = `
      <div class="history-modal-overlay">
        <div class="history-modal">
          <div class="history-header">
            <h2>历史记录 History (${entries.length}/${50})</h2>
            <button class="close-btn" id="close-history">&times;</button>
          </div>
          <div class="history-content">
            ${entries.length > 0 ? this.renderEntries(entries) : this.renderEmpty()}
          </div>
          ${entries.length > 0 ? `
            <div class="history-footer">
              <button class="btn btn-secondary" id="clear-all-history">
                清空全部 Clear All
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = document.querySelector('.history-modal-overlay');
  }

  /**
   * Render history entries
   * @param {Array} entries
   * @returns {string}
   */
  renderEntries(entries) {
    return `
      <div class="history-list">
        ${entries.map(entry => this.renderEntry(entry)).join('')}
      </div>
    `;
  }

  /**
   * Render single history entry
   * @param {Object} entry
   * @returns {string}
   */
  renderEntry(entry) {
    const timeAgo = this.getTimeAgo(entry.timestamp);
    const criteriaSummary = this.getCriteriaSummary(entry.criteria);
    const firstNamePreview = entry.names[0]?.nativeScript || '';
    const nameCount = entry.names.length;

    return `
      <div class="history-entry" data-entry-id="${entry.id}">
        <div class="history-entry-header">
          <div class="history-entry-time">${timeAgo}</div>
          <button class="delete-entry-btn" data-entry-id="${entry.id}" title="删除 Delete">
            🗑️
          </button>
        </div>
        <div class="history-entry-summary">
          <strong>${criteriaSummary}</strong>
        </div>
        <div class="history-entry-preview">
          ${nameCount} names: ${firstNamePreview}${nameCount > 1 ? '...' : ''}
        </div>
        <div class="history-entry-details hidden" id="details-${entry.id}">
          ${this.renderNames(entry.names)}
        </div>
        <button class="toggle-details-btn" data-entry-id="${entry.id}">
          展开查看 Show Details
        </button>
      </div>
    `;
  }

  /**
   * Render names list
   * @param {Array} names
   * @returns {string}
   */
  renderNames(names) {
    return `
      <div class="history-names-list">
        ${names.map(name => `
          <div class="history-name-item">
            <div class="name-native">${name.nativeScript}</div>
            <div class="name-pinyin">${name.romanization}</div>
            <div class="name-reason">${name.reason || ''}</div>
            ${name.englishNames ? this.renderEnglishNames(name.englishNames) : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Render English names
   * @param {Array} englishNames
   * @returns {string}
   */
  renderEnglishNames(englishNames) {
    if (!englishNames || englishNames.length === 0) return '';
    
    return `
      <div class="history-english-names">
        <div class="history-english-header">英文名推荐：</div>
        ${englishNames.map(en => `
          <div class="history-english-item">
            <strong>${en.name}</strong> - ${en.reason}
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Render empty state
   * @returns {string}
   */
  renderEmpty() {
    return `
      <div class="history-empty">
        <p style="font-size: 3rem; margin-bottom: 1rem;">📝</p>
        <p style="font-size: 1.2rem; color: var(--text-secondary);">
          暂无历史记录<br>No history yet
        </p>
        <p style="margin-top: 1rem; color: var(--text-secondary);">
          生成名字后会自动保存在这里<br>
          Generated names will be automatically saved here
        </p>
      </div>
    `;
  }

  /**
   * Get time ago string
   * @param {string} timestamp
   * @returns {string}
   */
  getTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚 Just now';
    if (diffMins < 60) return `${diffMins} 分钟前 ${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} 小时前 ${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} 天前 ${diffDays} days ago`;
    
    return past.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  }

  /**
   * Get criteria summary
   * @param {Object} criteria
   * @returns {string}
   */
  getCriteriaSummary(criteria) {
    const parts = [];
    
    const genderLabels = { male: '男', female: '女', neutral: '中性' };
    if (criteria.gender) parts.push(genderLabels[criteria.gender] || criteria.gender);
    
    if (criteria.surname) parts.push(`姓${criteria.surname}`);
    
    if (criteria.expectations) {
      const expectPreview = criteria.expectations.length > 20 
        ? criteria.expectations.substring(0, 20) + '...' 
        : criteria.expectations;
      parts.push(`期望: ${expectPreview}`);
    }

    return parts.join(', ') || '未知条件';
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Close button
    const closeBtn = this.modal.querySelector('#close-history');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.hide());
    }

    // Click outside to close
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.hide();
      }
    });

    // Delete entry buttons
    const deleteButtons = this.modal.querySelectorAll('.delete-entry-btn');
    deleteButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.entryId;
        if (this.onDelete) {
          this.onDelete(id);
        }
      });
    });

    // Toggle details buttons
    const toggleButtons = this.modal.querySelectorAll('.toggle-details-btn');
    toggleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.entryId;
        const details = this.modal.querySelector(`#details-${id}`);
        if (details) {
          details.classList.toggle('hidden');
          btn.textContent = details.classList.contains('hidden') 
            ? '展开查看 Show Details' 
            : '收起 Hide';
        }
      });
    });

    // Clear all button
    const clearAllBtn = this.modal.querySelector('#clear-all-history');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        if (confirm('确定要清空所有历史记录吗？\nClear all history?')) {
          if (this.onClearAll) {
            this.onClearAll();
          }
        }
      });
    }
  }
}
