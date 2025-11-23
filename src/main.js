/**
 * Main application entry point
 */

import { databaseService } from './services/DatabaseService.js';
import { nameGeneratorService } from './services/NameGeneratorService.js';
import { historyService } from './services/HistoryService.js';
import { supabaseService } from './services/SupabaseService.js';
import AdminService from './services/AdminService.js';
import { NameInputForm } from './ui/NameInputForm.js';
import { NameDisplayList } from './ui/NameDisplayList.js';
import { HistoryView } from './ui/HistoryView.js';
import { AuthModal } from './ui/AuthModal.js';
import { UserMenu } from './ui/UserMenu.js';
import { AdminPanel } from './ui/AdminPanel.js';

// UI Components
let inputForm;
let displayList;
let historyView;
let authModal;
let userMenu;
let adminService;
let adminPanel;

/**
 * Initialize the application
 */
async function init() {
  try {
    showLoading(true);

    // Initialize database
    console.log('Initializing database...');
    await databaseService.initialize();
    console.log('Database ready');

    // Initialize Supabase
    const supabaseReady = await supabaseService.initialize();
    if (supabaseReady) {
      console.log('Supabase ready - Cloud features enabled');
      console.log('Current user:', supabaseService.getCurrentUser());
    } else {
      console.log('Supabase not configured - Using localStorage only');
      console.log('Check .env file for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    }

    // Initialize UI components
    inputForm = new NameInputForm('name-input-form', handleGenerateNames);
    displayList = new NameDisplayList('name-display-list');
    historyView = new HistoryView();
    authModal = new AuthModal();
    userMenu = new UserMenu('user-menu-container');
    
    // Initialize admin service
    adminService = new AdminService(supabaseService);
    adminPanel = new AdminPanel(adminService);

    // 设置英文名生成的回调
    displayList.setEnglishNameCallback(handleEnglishNameGenerated);

    // Setup buttons
    setupHistoryButton();
    setupAuthButtons();
    
    // Update UI based on auth state
    updateAuthUI();
    
    // Check localStorage availability
    if (!historyService.isAvailable) {
      showWarning('History not available (private browsing mode?)');
    }

    showLoading(false);
    console.log('Application initialized');

  } catch (error) {
    console.error('Initialization error:', error);
    showError(`Failed to initialize application: ${error.message}`);
  }
}

/**
 * Handle name generation request
 * @param {Object} criteria - Name criteria
 */
async function handleGenerateNames(criteria) {
  try {
    showLoading(true);
    hideError();
    displayList.showLoading();

    console.log('Generating names with criteria:', criteria);
    
    const result = await nameGeneratorService.generateNames(criteria);
    
    console.log(`Generated ${result.names.length} names`);
    
    if (result.names.length === 0) {
      showError('No valid names were generated. Please try again.');
      displayList.clear();
    } else {
      // 先显示结果
      displayList.display(result.names);
      
      // Auto-save to history (localStorage or cloud)
      const savedGeneration = await saveToHistory({
        criteria,
        names: result.names
      });
      
      // 如果保存成功且返回了ID，更新每个name的savedId
      if (savedGeneration && savedGeneration.id) {
        result.names.forEach(name => {
          name.savedGenerationId = savedGeneration.id;
        });
      }
    }

    showLoading(false);

  } catch (error) {
    console.error('Generation error:', error);
    showError(error.message);
    displayList.showError(error.message);
    showLoading(false);
  }
}

/**
 * Show/hide loading indicator
 * @param {boolean} show
 */
function showLoading(show) {
  const loadingEl = document.getElementById('loading-indicator');
  if (loadingEl) {
    if (show) {
      loadingEl.classList.remove('hidden');
    } else {
      loadingEl.classList.add('hidden');
    }
  }
}

/**
 * Show error message
 * @param {string} message
 */
function showError(message) {
  const errorEl = document.getElementById('error-message');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }
}

/**
 * Hide error message
 */
function hideError() {
  const errorEl = document.getElementById('error-message');
  if (errorEl) {
    errorEl.classList.add('hidden');
    errorEl.textContent = '';
  }
}

/**
 * Show success message
 * @param {string} message
 */
function showSuccess(message) {
  const toast = document.createElement('div');
  toast.className = 'toast-success';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 100);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

/**
 * Show warning message
 * @param {string} message
 */
function showWarning(message) {
  console.warn(message);
  // Could add UI warning banner if needed
}

/**
 * Setup history button
 */
function setupHistoryButton() {
  const historyBtn = document.getElementById('history-btn');
  if (historyBtn) {
    historyBtn.addEventListener('click', showHistory);
  }
}

/**
 * Show history modal
 */
async function showHistory() {
  let entries = [];
  
  if (supabaseService.isLoggedIn()) {
    // Load from cloud
    try {
      const cloudData = await supabaseService.getGenerations();
      // Convert Supabase format to history format
      entries = cloudData.map(item => ({
        id: item.id,
        timestamp: item.created_at,
        criteria: item.criteria,
        names: item.names // 直接使用 names，其中已包含各自的 englishNames
      }));
    } catch (error) {
      console.error('Failed to load cloud history:', error);
      showError('加载云端历史失败 Failed to load cloud history');
    }
  } else {
    // Load from localStorage
    entries = historyService.getAll();
  }
  
  historyView.show(entries, handleDeleteEntry, handleClearAll);
}

/**
 * Handle delete history entry
 * @param {string} id
 */
async function handleDeleteEntry(id) {
  try {
    if (supabaseService.isLoggedIn()) {
      // Delete from cloud
      await supabaseService.deleteGeneration(id);
    } else {
      // Delete from localStorage
      historyService.delete(id);
    }
    await showHistory(); // Refresh view
  } catch (error) {
    console.error('Delete failed:', error);
    showError('删除失败 Delete failed');
  }
}

/**
 * Handle clear all history
 */
async function handleClearAll() {
  try {
    if (supabaseService.isLoggedIn()) {
      // Clear cloud history
      await supabaseService.deleteAllGenerations();
    } else {
      // Clear localStorage
      historyService.clearAll();
    }
    historyView.hide();
    showSuccess('历史记录已清空 History cleared');
  } catch (error) {
    console.error('Clear failed:', error);
    showError('清空失败 Clear failed');
  }
}

/**
 * Setup auth buttons
 */
function setupAuthButtons() {
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => authModal.showLogin(handleAuth));
  }
}

/**
 * Update UI based on authentication state
 */
async function updateAuthUI() {
  const loginBtn = document.getElementById('login-btn');
  const userMenuContainer = document.getElementById('user-menu-container');
  
  if (supabaseService.isLoggedIn()) {
    // User is logged in
    if (loginBtn) loginBtn.style.display = 'none';
    const user = supabaseService.getCurrentUser();
    
    // Check if user is admin
    const isAdmin = await adminService.checkAdminRole();
    
    if (user && userMenu) {
      userMenu.show(user, handleLogout, isAdmin, isAdmin ? handleAdminPanel : null);
    }
  } else {
    // User is logged out
    if (loginBtn) loginBtn.style.display = 'block';
    if (userMenuContainer) userMenuContainer.innerHTML = '';
    
    // Reset admin cache
    adminService.resetCache();
  }
}

/**
 * Handle authentication (login or register)
 * @param {Object} authData
 */
async function handleAuth(authData) {
  try {
    const { email, password, isLogin } = authData;
    
    if (isLogin) {
      const result = await supabaseService.signIn(email, password);
      console.log('Login result:', result);
      showSuccess('登录成功 Logged in successfully');
    } else {
      const result = await supabaseService.signUp(email, password);
      console.log('Signup result:', result);
      showSuccess('注册成功 Registered successfully');
    }
    
    console.log('Current user after auth:', supabaseService.getCurrentUser());
    console.log('Is logged in:', supabaseService.isLoggedIn());
    
    updateAuthUI();
  } catch (error) {
    console.error('Auth error:', error);
    throw new Error(error.message || '认证失败 Authentication failed');
  }
}

/**
 * Handle logout
 */
async function handleLogout() {
  try {
    await supabaseService.signOut();
    updateAuthUI();
    
    // 清空页面数据
    displayList.clear();
    
    showSuccess('已退出登录 Logged out');
  } catch (error) {
    console.error('Logout error:', error);
    showError('退出失败 Logout failed');
  }
}

/**
 * Handle admin panel
 */
async function handleAdminPanel() {
  try {
    await adminPanel.show();
  } catch (error) {
    console.error('Admin panel error:', error);
    showError(`管理面板错误: ${error.message}`);
  }
}

/**
 * Save generation to history (cloud or local)
 * @param {Object} generation
 * @returns {Promise<Object>} Saved generation object with ID
 */
async function saveToHistory(generation) {
  try {
    console.log('=== Save to History Debug ===');
    console.log('Supabase initialized:', supabaseService.initialized);
    console.log('Is logged in:', supabaseService.isLoggedIn());
    console.log('Current user:', supabaseService.getCurrentUser());
    
    if (supabaseService.isLoggedIn()) {
      // Save to cloud
      console.log('Saving to Supabase cloud...', generation);
      const result = await supabaseService.saveGeneration(generation);
      console.log('Supabase save result:', result);
      
      showSuccess('已保存到云端 Saved to cloud');
      
      // 返回保存后的对象（包含ID）
      return result;
    } else {
      // Save to localStorage
      console.log('Saving to localStorage...');
      const saved = historyService.save(generation);
      if (saved) {
        showSuccess('已保存到本地 Saved locally');
      }
      return null;
    }
  } catch (error) {
    console.error('Save error:', error);
    console.error('Error details:', error.message, error.details, error.hint);
    showError(`保存失败: ${error.message || 'Unknown error'}`);
    // Fallback to localStorage if cloud save fails
    historyService.save(generation);
    showWarning('云端保存失败，已保存到本地 Cloud save failed, saved locally');
    return null;
  }
}

/**
 * Handle English name generated event
 * @param {Object} nameObj - Name object with English names
 * @param {Array} englishNames - Generated English names
 */
async function handleEnglishNameGenerated(nameObj, englishNames) {
  console.log('English name generated for:', nameObj, englishNames);
  console.log('Saved generation ID:', nameObj.savedGenerationId);
  
  // 如果有 savedGenerationId，说明这是已保存的数据，需要更新
  if (nameObj.savedGenerationId && supabaseService.isLoggedIn()) {
    try {
      const chineseName = nameObj.native_script || nameObj.nativeScript;
      // 更新云端数据，给特定的中文名添加英文名
      await supabaseService.updateGenerationEnglishNames(
        nameObj.savedGenerationId, 
        chineseName,
        englishNames
      );
      console.log('English names saved to database for:', chineseName);
      showSuccess('英文名已保存 English names saved');
    } catch (error) {
      console.error('Failed to save English names:', error);
      showWarning('英文名保存失败 Failed to save English names');
    }
  } else {
    console.log('No savedGenerationId, English names not saved to cloud');
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Handle page visibility changes (persist database)
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    await databaseService.persist();
  }
});

// Persist database before page unload
window.addEventListener('beforeunload', async () => {
  await databaseService.persist();
});

// Export for debugging
window.DEBUG = {
  databaseService,
  nameGeneratorService,
  supabaseService,
  inputForm,
  displayList
};
