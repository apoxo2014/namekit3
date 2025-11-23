/**
 * AuthModal - Login and Registration UI
 */

export class AuthModal {
  constructor() {
    this.modal = null;
    this.onSuccess = null;
  }

  /**
   * Show login modal
   * @param {Function} onSuccess - Callback after successful auth
   */
  showLogin(onSuccess) {
    this.onSuccess = onSuccess;
    this.render('login');
    this.attachEventListeners();
  }

  /**
   * Show registration modal
   * @param {Function} onSuccess - Callback after successful auth
   */
  showRegister(onSuccess) {
    this.onSuccess = onSuccess;
    this.render('register');
    this.attachEventListeners();
  }

  /**
   * Hide modal
   */
  hide() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
  }

  /**
   * Render auth modal
   * @param {string} mode - 'login' or 'register'
   */
  render(mode) {
    this.hide();

    const isLogin = mode === 'login';
    const title = isLogin ? '登录 Login' : '注册 Register';
    const submitText = isLogin ? '登录 Sign In' : '注册 Sign Up';
    const switchText = isLogin ? '没有账号？注册' : '已有账号？登录';
    const switchMode = isLogin ? 'register' : 'login';

    const modalHTML = `
      <div class="auth-modal-overlay">
        <div class="auth-modal">
          <div class="auth-header">
            <h2>${title}</h2>
            <button class="close-btn" id="close-auth">&times;</button>
          </div>
          <div class="auth-content">
            <form id="auth-form">
              <div class="form-group">
                <label for="auth-email">邮箱 Email</label>
                <input 
                  type="email" 
                  id="auth-email" 
                  name="email" 
                  required 
                  autocomplete="email"
                  placeholder="your@email.com"
                />
              </div>
              
              <div class="form-group">
                <label for="auth-password">密码 Password</label>
                <input 
                  type="password" 
                  id="auth-password" 
                  name="password" 
                  required 
                  autocomplete="${isLogin ? 'current-password' : 'new-password'}"
                  minlength="8"
                  placeholder="至少8个字符 Min 8 characters"
                />
                ${!isLogin ? '<small class="form-hint">密码至少8个字符 Password must be at least 8 characters</small>' : ''}
              </div>

              <div id="auth-error" class="auth-error hidden"></div>

              <button type="submit" class="btn btn-primary auth-submit" id="auth-submit">
                ${submitText}
              </button>

              <div class="auth-switch">
                <button type="button" class="btn-link" id="auth-switch">
                  ${switchText}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.modal = document.querySelector('.auth-modal-overlay');
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Close button
    const closeBtn = this.modal.querySelector('#close-auth');
    closeBtn.addEventListener('click', () => this.hide());

    // Click outside to close
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.hide();
      }
    });

    // Form submission
    const form = this.modal.querySelector('#auth-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleSubmit(e.target);
    });

    // Switch mode
    const switchBtn = this.modal.querySelector('#auth-switch');
    switchBtn.addEventListener('click', () => {
      const currentMode = this.modal.querySelector('#auth-submit').textContent.includes('Sign In') ? 'login' : 'register';
      const newMode = currentMode === 'login' ? 'register' : 'login';
      this.render(newMode);
      this.attachEventListeners();
    });
  }

  /**
   * Handle form submission
   * @param {HTMLFormElement} form
   */
  async handleSubmit(form) {
    const submitBtn = form.querySelector('#auth-submit');
    const errorDiv = form.querySelector('#auth-error');
    const email = form.email.value.trim();
    const password = form.password.value;

    // Clear previous errors
    errorDiv.classList.add('hidden');
    errorDiv.textContent = '';

    // Disable submit button
    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '处理中... Processing...';

    try {
      const isLogin = originalText.includes('Sign In');
      
      // Call the success callback with auth data
      if (this.onSuccess) {
        await this.onSuccess({ email, password, isLogin });
      }

      this.hide();
    } catch (error) {
      console.error('Auth error:', error);
      errorDiv.textContent = error.message || '操作失败 Operation failed';
      errorDiv.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }

  /**
   * Show error message
   * @param {string} message
   */
  showError(message) {
    if (!this.modal) return;
    const errorDiv = this.modal.querySelector('#auth-error');
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.classList.remove('hidden');
    }
  }
}
