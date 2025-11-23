/**
 * NameDisplayList - UI component for displaying generated names
 */

export class NameDisplayList {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.error(`Container element with id "${containerId}" not found`);
      return;
    }
    this.names = [];
  }

  /**
   * Display list of names
   * @param {Array} names - Array of name objects
   */
  display(names) {
    if (!this.container) return;
    
    this.names = names;

    if (!names || names.length === 0) {
      this.container.innerHTML = `
        <div class="text-center" style="padding: 2rem;">
          <p style="color: var(--text-secondary);">暂无结果 No names generated yet</p>
        </div>
      `;
      return;
    }

    const nameCards = names.map(name => this.createNameCard(name)).join('');
    
    this.container.innerHTML = `
      <div class="results-header" style="margin-bottom: 1rem;">
        <h2 style="font-size: 1.5rem; color: var(--text-primary);">
          生成的姓名 Generated Names (${names.length})
        </h2>
      </div>
      <div class="name-grid">
        ${nameCards}
      </div>
    `;
    
    // 添加英文名生成按钮的事件监听
    this.attachEnglishNameListeners();
  }

  /**
   * Attach event listeners for English name generation
   */
  attachEnglishNameListeners() {
    const buttons = this.container.querySelectorAll('.btn-generate-english');
    buttons.forEach(button => {
      button.addEventListener('click', async (e) => {
        const nameId = e.target.dataset.nameId;
        const pinyin = e.target.dataset.pinyin;
        const chinese = e.target.dataset.chinese;
        await this.generateEnglishName(nameId, pinyin, chinese, button);
      });
    });
  }

  /**
   * Generate English name based on pinyin
   * @param {string} nameId
   * @param {string} pinyin
   * @param {string} chinese
   * @param {HTMLElement} button
   */
  async generateEnglishName(nameId, pinyin, chinese, button) {
    const section = document.getElementById(`english-${nameId}`);
    if (!section) return;
    
    // 显示加载状态
    button.disabled = true;
    button.textContent = '⏳ 生成中... Generating...';
    section.innerHTML = '<div class="loading-english">正在生成英文名...</div>';
    
    try {
      // 调用 LLM 生成英文名
      const response = await fetch(import.meta.env.VITE_LLM_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_LLM_API_KEY}`
        },
        body: JSON.stringify({
          model: import.meta.env.VITE_LLM_MODEL || 'deepseek-chat',
          messages: [{
            role: 'user',
            content: `根据中文名"${chinese}"（拼音：${pinyin}），推荐3个相似发音的英文名。要求：
1. 发音尽可能接近拼音
2. 是常见的英文名字
3. 简短说明为什么推荐

返回JSON格式：
[
  {"name": "英文名", "reason": "推荐理由"}
]`
          }],
          temperature: 0.7,
          max_tokens: 500
        })
      });
      
      const data = await response.json();
      const content = data.choices[0].message.content;
      
      // 尝试解析JSON
      let englishNames;
      try {
        englishNames = JSON.parse(content.match(/\[[\s\S]*\]/)[0]);
      } catch {
        englishNames = [
          { name: "Error", reason: "生成失败，请重试" }
        ];
      }
      
      // 保存英文名到当前名字对象
      const nameObj = this.names.find(n => {
        const nativeScript = n.native_script || n.nativeScript;
        return nativeScript === chinese && n.romanization === pinyin;
      });
      
      if (nameObj) {
        nameObj.englishNames = englishNames;
        console.log('English names added to name object:', nameObj);
        
        // 触发保存事件（如果有回调）
        if (this.onEnglishNameGenerated) {
          this.onEnglishNameGenerated(nameObj, englishNames);
        }
      } else {
        console.warn('Could not find name object to save English names');
      }
      
      // 显示英文名
      section.innerHTML = `
        <div class="english-names">
          <div class="english-header">推荐英文名：</div>
          ${englishNames.map(en => `
            <div class="english-name-item">
              <strong>${en.name}</strong>
              <div class="english-reason">${en.reason}</div>
            </div>
          `).join('')}
        </div>
      `;
      
      // 更新按钮
      button.textContent = '✓ 已生成 Generated';
      button.disabled = true;
      button.style.opacity = '0.6';
      
    } catch (error) {
      console.error('English name generation error:', error);
      section.innerHTML = '<div class="error-english">生成失败，请重试</div>';
      button.disabled = false;
      button.textContent = '🌍 生成英文名 Generate English Name';
    }
  }

  /**
   * Set callback for English name generation
   * @param {Function} callback
   */
  setEnglishNameCallback(callback) {
    this.onEnglishNameGenerated = callback;
  }

  /**
   * Create HTML for a single name card
   * @param {Object} name - Name object
   * @returns {string}
   */
  createNameCard(name) {
    const genderLabel = this.getGenderLabel(name.gender);
    const genderEmoji = this.getGenderEmoji(name.gender);
    const reason = name.reason || '暂无说明 No description';
    const nameId = name.id || Math.random().toString(36).substr(2, 9);
    
    return `
      <div class="name-card" data-name-id="${nameId}">
        <div class="name-native">${name.native_script || name.nativeScript}</div>
        <div class="name-pinyin">${name.romanization}</div>
        <div class="name-reason">${reason}</div>
        <div class="name-gender">
          ${genderEmoji} ${genderLabel}
        </div>
        <div class="name-english-section" id="english-${nameId}"></div>
        <button class="btn-generate-english" data-name-id="${nameId}" data-pinyin="${name.romanization}" data-chinese="${name.native_script || name.nativeScript}">
          🌍 生成英文名 Generate English Name
        </button>
      </div>
    `;
  }

  /**
   * Get gender label text
   * @param {string} gender
   * @returns {string}
   */
  getGenderLabel(gender) {
    const labels = {
      'male': '男 Male',
      'female': '女 Female',
      'neutral': '中性 Neutral'
    };
    return labels[gender] || gender;
  }

  /**
   * Get gender emoji
   * @param {string} gender
   * @returns {string}
   */
  getGenderEmoji(gender) {
    const emojis = {
      'male': '👨',
      'female': '👩',
      'neutral': '🧑'
    };
    return emojis[gender] || '👤';
  }

  /**
   * Clear displayed names
   */
  clear() {
    if (!this.container) return;
    this.names = [];
    this.container.innerHTML = '';
  }

  /**
   * Show loading state
   */
  showLoading() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="text-center" style="padding: 2rem;">
        <div class="spinner" style="margin: 0 auto 1rem;"></div>
        <p style="color: var(--text-secondary);">正在生成姓名... Generating names...</p>
      </div>
    `;
  }

  /**
   * Show error state
   * @param {string} message
   */
  showError(message) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="error">
        <strong>错误 Error:</strong> ${message}
      </div>
    `;
  }
}
