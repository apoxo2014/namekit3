/**
 * UserMenu - User account dropdown menu
 */

export class UserMenu {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.user = null;
    this.onLogout = null;
  }

  /**
   * Show user menu
   * @param {Object} user - User object
   * @param {Function} onLogout - Logout callback
   * @param {boolean} isAdmin - Whether user is admin
   * @param {Function} onAdminPanel - Admin panel callback
   */
  show(user, onLogout, isAdmin = false, onAdminPanel = null) {
    this.user = user;
    this.onLogout = onLogout;
    this.isAdmin = isAdmin;
    this.onAdminPanel = onAdminPanel;
    this.render();
    this.attachEventListeners();
  }

  /**
   * Hide user menu
   */
  hide() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }

  /**
   * Render user menu
   */
  render() {
    if (!this.container || !this.user) return;

    const email = this.user.email;
    const displayName = email.split('@')[0];

    this.container.innerHTML = `
      <div class="user-menu">
        <button class="user-menu-trigger" id="user-menu-trigger">
          <span class="user-avatar">${this.isAdmin ? '👑' : '👤'}</span>
          <span class="user-name">${displayName}</span>
          <span class="dropdown-arrow">▼</span>
        </button>
        <div class="user-menu-dropdown hidden" id="user-menu-dropdown">
          <div class="user-menu-header">
            <div class="user-email">${email}</div>
            ${this.isAdmin ? '<div style="color: #764ba2; font-size: 0.85rem; margin-top: 0.25rem;">👑 管理员 Admin</div>' : ''}
          </div>
          <div class="user-menu-divider"></div>
          ${this.isAdmin ? `
            <button class="user-menu-item" id="admin-panel-btn">
              <span>🔧</span>
              <span>管理面板 Admin Panel</span>
            </button>
            <div class="user-menu-divider"></div>
          ` : ''}
          <button class="user-menu-item" id="user-logout">
            <span>🚪</span>
            <span>退出登录 Logout</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    const trigger = this.container.querySelector('#user-menu-trigger');
    const dropdown = this.container.querySelector('#user-menu-dropdown');
    const logoutBtn = this.container.querySelector('#user-logout');
    const adminPanelBtn = this.container.querySelector('#admin-panel-btn');

    if (!trigger || !dropdown) return;

    // Toggle dropdown
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('hidden');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!this.container.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });

    // Admin panel button
    if (adminPanelBtn && this.onAdminPanel) {
      adminPanelBtn.addEventListener('click', async () => {
        dropdown.classList.add('hidden');
        await this.onAdminPanel();
      });
    }

    // Logout button
    if (logoutBtn && this.onLogout) {
      logoutBtn.addEventListener('click', async () => {
        dropdown.classList.add('hidden');
        await this.onLogout();
      });
    }
  }
}
