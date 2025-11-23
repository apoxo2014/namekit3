/**
 * AdminPanel - Main admin panel component
 * Container for admin user list and history viewer
 */

export class AdminPanel {
  constructor(adminService) {
    this.adminService = adminService;
    this.modal = null;
    this.currentView = 'users'; // 'users' or 'history'
    this.currentUserId = null;
    this.userListComponent = null;
    this.historyComponent = null;
  }

  /**
   * Show admin panel
   */
  async show() {
    // Check admin permission
    const isAdmin = await this.adminService.checkAdminRole();
    if (!isAdmin) {
      alert('权限不足：仅管理员可访问 Access Denied: Admins only');
      return;
    }

    this.render();
    this.attachEventListeners();
    await this.showUserList();
  }

  /**
   * Render modal HTML
   */
  render() {
    // Remove existing modal
    this.hide();

    const modalHTML = `
      <div class="admin-modal-overlay">
        <div class="admin-modal">
          <div class="admin-header">
            <h2>🔧 管理员面板 Admin Panel</h2>
            <button class="close-btn" id="close-admin">&times;</button>
          </div>
          
          <div class="admin-nav">
            <button class="admin-nav-btn active" data-view="users">
              👥 用户管理
            </button>
            <button class="admin-nav-btn" data-view="history" style="display:none;">
              📋 用户历史
            </button>
          </div>

          <div class="admin-content" id="admin-content">
            <div class="loading">
              <div class="spinner"></div>
              <p>加载中... Loading...</p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = document.querySelector('.admin-modal-overlay');
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    if (!this.modal) return;

    // Close button
    const closeBtn = this.modal.querySelector('#close-admin');
    closeBtn?.addEventListener('click', () => this.hide());

    // Click outside to close
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.hide();
      }
    });

    // Navigation buttons
    const navBtns = this.modal.querySelectorAll('.admin-nav-btn');
    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this.switchView(view);
      });
    });
  }

  /**
   * Switch between views
   */
  async switchView(view) {
    this.currentView = view;

    // Update nav buttons
    const navBtns = this.modal.querySelectorAll('.admin-nav-btn');
    navBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    // Load corresponding view
    if (view === 'users') {
      await this.showUserList();
    } else if (view === 'history') {
      await this.showUserHistory(this.currentUserId);
    }
  }

  /**
   * Show user list view
   */
  async showUserList() {
    const content = this.modal.querySelector('#admin-content');
    if (!content) return;

    // Import AdminUserList dynamically
    const { AdminUserList } = await import('./AdminUserList.js');
    
    this.userListComponent = new AdminUserList(
      this.adminService,
      (userId) => this.navigateToUserHistory(userId)
    );

    await this.userListComponent.render(content);
  }

  /**
   * Navigate to user history view
   */
  async navigateToUserHistory(userId) {
    this.currentUserId = userId;
    
    // Show history nav button
    const historyNavBtn = this.modal.querySelector('[data-view="history"]');
    if (historyNavBtn) {
      historyNavBtn.style.display = 'block';
    }

    await this.switchView('history');
  }

  /**
   * Show user history view
   */
  async showUserHistory(userId) {
    const content = this.modal.querySelector('#admin-content');
    if (!content) return;

    // Import AdminUserHistory dynamically
    const { AdminUserHistory } = await import('./AdminUserHistory.js');
    
    this.historyComponent = new AdminUserHistory(
      this.adminService,
      userId,
      () => this.switchView('users')
    );

    await this.historyComponent.render(content);
  }

  /**
   * Hide modal
   */
  hide() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }

    // Reset state
    this.currentView = 'users';
    this.currentUserId = null;
    this.userListComponent = null;
    this.historyComponent = null;
  }
}
