/**
 * AdminUserList - User list management component
 * Displays all users with statistics and delete actions
 */

export class AdminUserList {
  constructor(adminService, onViewHistory) {
    this.adminService = adminService;
    this.onViewHistory = onViewHistory;
    this.currentPage = 0;
    this.pageSize = 50;
    this.users = [];
    this.totalPages = 0;
  }

  /**
   * Render user list
   */
  async render(container) {
    try {
      await this.loadUsers();
      this.renderUserList(container);
    } catch (error) {
      console.error('Failed to load users:', error);
      container.innerHTML = `
        <div class="error">
          加载用户列表失败：${error.message}<br>
          Failed to load users: ${error.message}
        </div>
      `;
    }
  }

  /**
   * Load users from API
   */
  async loadUsers() {
    const result = await this.adminService.getAllUsers(this.currentPage, this.pageSize);
    this.users = result.users;
    this.totalPages = result.totalPages;
  }

  /**
   * Render user list HTML
   */
  renderUserList(container) {
    if (!this.users || this.users.length === 0) {
      container.innerHTML = `
        <div class="admin-empty">
          <p style="font-size: 3rem; margin-bottom: 1rem;">👥</p>
          <p style="font-size: 1.2rem; color: var(--text-secondary);">
            暂无用户<br>No users yet
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="admin-user-list">
        <div class="admin-list-header">
          <h3>用户列表 (${this.users.length})</h3>
        </div>
        
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>邮箱 Email</th>
                <th>注册时间 Registered</th>
                <th>记录数 Records</th>
                <th>角色 Role</th>
                <th>操作 Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.users.map(user => this.renderUserRow(user)).join('')}
            </tbody>
          </table>
        </div>

        ${this.renderPagination()}
      </div>
    `;

    this.attachEventListeners(container);
  }

  /**
   * Render single user row
   */
  renderUserRow(user) {
    const createdAt = new Date(user.created_at).toLocaleString('zh-CN');
    const isAdmin = user.role === 'admin';
    const roleLabel = isAdmin ? '👑 管理员 Admin' : '👤 用户 User';

    return `
      <tr data-user-id="${user.id}">
        <td class="user-email">${user.email}</td>
        <td>${createdAt}</td>
        <td class="text-center">${user.generation_count || 0}</td>
        <td>${roleLabel}</td>
        <td class="admin-actions">
          <button class="btn-admin-action btn-view-history" data-user-id="${user.id}" title="查看历史">
            📋 历史
          </button>
          ${!isAdmin ? `
            <button class="btn-admin-action btn-delete-user" data-user-id="${user.id}" data-email="${user.email}" title="删除用户">
              🗑️ 删除
            </button>
          ` : '<span style="color: var(--text-secondary); font-size: 0.85rem;">不可删除</span>'}
        </td>
      </tr>
    `;
  }

  /**
   * Render pagination controls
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
    // View history buttons
    container.querySelectorAll('.btn-view-history').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.dataset.userId;
        if (this.onViewHistory) {
          this.onViewHistory(userId);
        }
      });
    });

    // Delete user buttons
    container.querySelectorAll('.btn-delete-user').forEach(btn => {
      btn.addEventListener('click', async () => {
        const userId = btn.dataset.userId;
        const email = btn.dataset.email;
        await this.handleDeleteUser(userId, email, container);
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
   * Handle delete user action
   */
  async handleDeleteUser(userId, email, container) {
    const confirmed = confirm(
      `确定要删除用户 ${email} 及其所有数据吗？\n\n此操作不可恢复！\n\nAre you sure you want to delete user ${email} and all their data?\n\nThis action cannot be undone!`
    );

    if (!confirmed) return;

    try {
      // Show loading
      const row = container.querySelector(`tr[data-user-id="${userId}"]`);
      if (row) {
        row.style.opacity = '0.5';
      }

      await this.adminService.deleteUser(userId);
      
      // Reload user list
      await this.render(container);
      
      alert(`用户 ${email} 已删除\nUser ${email} deleted successfully`);
    } catch (error) {
      console.error('Delete user failed:', error);
      alert(`删除失败：${error.message}\nDelete failed: ${error.message}`);
      
      // Restore row opacity
      const row = container.querySelector(`tr[data-user-id="${userId}"]`);
      if (row) {
        row.style.opacity = '1';
      }
    }
  }
}
