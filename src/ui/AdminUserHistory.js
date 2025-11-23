/**
 * AdminUserHistory - User generation history viewer for admins
 * Shows history of a specific user with delete capabilities
 */

export class AdminUserHistory {
  constructor(adminService, userId, onBack) {
    this.adminService = adminService;
    this.userId = userId;
    this.onBack = onBack;
    this.currentPage = 0;
    this.pageSize = 50;
    this.generations = [];
    this.totalPages = 0;
    this.userDetails = null;
  }

  /**
   * Render user history
   */
  async render(container) {
    try {
      await this.loadUserDetails();
      await this.loadGenerations();
      this.renderHistory(container);
    } catch (error) {
      console.error('Failed to load user history:', error);
      container.innerHTML = `
        <div class="error">
          加载历史失败：${error.message}<br>
          Failed to load history: ${error.message}
        </div>
      `;
    }
  }

  /**
   * Load user details
   */
  async loadUserDetails() {
    this.userDetails = await this.adminService.getUserDetails(this.userId);
  }

  /**
   * Load user generations
   */
  async loadGenerations() {
    const result = await this.adminService.getUserGenerations(this.userId, this.currentPage, this.pageSize);
    this.generations = result.generations;
    this.totalPages = result.totalPages;
  }

  /**
   * Render history HTML
   */
  renderHistory(container) {
    if (!this.userDetails) {
      container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
      return;
    }

    container.innerHTML = `
      <div class="admin-user-history">
        <div class="admin-history-header">
          <button class="btn-back" id="back-to-users">
            ← 返回用户列表
          </button>
          <div class="user-info">
            <h3>👤 ${this.userDetails.email}</h3>
            <div class="user-stats">
              <span>总记录数: ${this.userDetails.generation_count || 0}</span>
              <span>注册时间: ${new Date(this.userDetails.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          ${this.generations.length > 0 ? `
            <button class="btn-danger" id="clear-all-history">
              🗑️ 清空全部历史
            </button>
          ` : ''}
        </div>

        <div class="admin-history-content">
          ${this.renderGenerations()}
        </div>

        ${this.renderPagination()}
      </div>
    `;

    this.attachEventListeners(container);
  }

  /**
   * Render generations list
   */
  renderGenerations() {
    if (!this.generations || this.generations.length === 0) {
      return `
        <div class="history-empty">
          <p style="font-size: 3rem; margin-bottom: 1rem;">📝</p>
          <p style="font-size: 1.2rem; color: var(--text-secondary);">
            该用户暂无生成记录<br>No generation history for this user
          </p>
        </div>
      `;
    }

    return `
      <div class="history-list">
        ${this.generations.map(gen => this.renderGenerationEntry(gen)).join('')}
      </div>
    `;
  }

  /**
   * Render single generation entry
   */
  renderGenerationEntry(entry) {
    const timeAgo = this.getTimeAgo(entry.created_at);
    const criteriaSummary = this.getCriteriaSummary(entry.criteria);
    const firstNamePreview = entry.names[0]?.nativeScript || entry.names[0]?.native_script || '';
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
   */
  renderNames(names) {
    return `
      <div class="history-names-list">
        ${names.map(name => `
          <div class="history-name-item">
            <div class="name-native">${name.nativeScript || name.native_script}</div>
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
   * Render pagination
   */
  renderPagination() {
    if (this.totalPages <= 1) return '';

    return `
      <div class="admin-pagination">
        <button class="btn-page" id="prev-page" ${this.currentPage === 0 ? 'disabled' : ''}>
          ← 上一页
        </button>
        <span class="page-info">
          第 ${this.currentPage + 1} / ${this.totalPages} 页
        </span>
        <button class="btn-page" id="next-page" ${this.currentPage >= this.totalPages - 1 ? 'disabled' : ''}>
          下一页 →
        </button>
      </div>
    `;
  }

  /**
   * Attach event listeners
   */
  attachEventListeners(container) {
    // Back button
    container.querySelector('#back-to-users')?.addEventListener('click', () => {
      if (this.onBack) {
        this.onBack();
      }
    });

    // Clear all button
    container.querySelector('#clear-all-history')?.addEventListener('click', () => {
      this.handleClearAll(container);
    });

    // Delete entry buttons
    container.querySelectorAll('.delete-entry-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const entryId = btn.dataset.entryId;
        await this.handleDeleteEntry(entryId, container);
      });
    });

    // Toggle details buttons
    container.querySelectorAll('.toggle-details-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const entryId = btn.dataset.entryId;
        const details = container.querySelector(`#details-${entryId}`);
        if (details) {
          const isHidden = details.classList.contains('hidden');
          details.classList.toggle('hidden');
          btn.textContent = isHidden ? '收起 Hide' : '展开查看 Show Details';
        }
      });
    });

    // Pagination
    const prevBtn = container.querySelector('#prev-page');
    const nextBtn = container.querySelector('#next-page');

    prevBtn?.addEventListener('click', async () => {
      if (this.currentPage > 0) {
        this.currentPage--;
        await this.render(container);
      }
    });

    nextBtn?.addEventListener('click', async () => {
      if (this.currentPage < this.totalPages - 1) {
        this.currentPage++;
        await this.render(container);
      }
    });
  }

  /**
   * Handle delete entry
   */
  async handleDeleteEntry(entryId, container) {
    const confirmed = confirm('确定要删除这条记录吗？\n\nDelete this record?');
    if (!confirmed) return;

    try {
      await this.adminService.deleteGeneration(entryId);
      await this.render(container);
      alert('删除成功\nDeleted successfully');
    } catch (error) {
      console.error('Delete failed:', error);
      alert(`删除失败：${error.message}\nDelete failed: ${error.message}`);
    }
  }

  /**
   * Handle clear all history
   */
  async handleClearAll(container) {
    const confirmed = confirm(
      `确定要清空用户 ${this.userDetails.email} 的所有历史记录吗？\n\n此操作不可恢复！\n\nClear all history for ${this.userDetails.email}?\n\nThis cannot be undone!`
    );
    
    if (!confirmed) return;

    try {
      const count = await this.adminService.deleteAllUserGenerations(this.userId);
      await this.render(container);
      alert(`已删除 ${count} 条记录\nDeleted ${count} records`);
    } catch (error) {
      console.error('Clear all failed:', error);
      alert(`清空失败：${error.message}\nFailed: ${error.message}`);
    }
  }

  /**
   * Get time ago string
   */
  getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚 Just now';
    if (minutes < 60) return `${minutes} 分钟前 ${minutes}m ago`;
    if (hours < 24) return `${hours} 小时前 ${hours}h ago`;
    return `${days} 天前 ${days}d ago`;
  }

  /**
   * Get criteria summary
   */
  getCriteriaSummary(criteria) {
    const parts = [];
    if (criteria.gender) parts.push(criteria.gender);
    if (criteria.surname) parts.push(`姓 ${criteria.surname}`);
    if (criteria.tonePreference) parts.push(criteria.tonePreference);
    return parts.join(', ') || '默认条件 Default';
  }
}
