/**
 * NameInputForm - UI component for name criteria input
 */

export class NameInputForm {
  constructor(containerId, onSubmit) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.error(`Container element with id "${containerId}" not found`);
      return;
    }
    this.onSubmit = onSubmit;
    this.currentCriteria = null;
    this.render();
    this.attachEventListeners();
  }

  render() {
    if (!this.container) return;
    
    this.container.innerHTML = `
      <form id="name-criteria-form">
        <div class="form-group">
          <label for="gender">性别 Gender *</label>
          <select id="gender" name="gender" required>
            <option value="">请选择 Please select</option>
            <option value="male">男 Male</option>
            <option value="female">女 Female</option>
            <option value="neutral">中性 Neutral</option>
          </select>
        </div>

        <div class="form-group">
          <label for="culture">文化 Culture *</label>
          <select id="culture" name="culture" required>
            <option value="chinese">中文 Chinese</option>
          </select>
        </div>

        <div class="form-group">
          <label for="surname">指定姓氏 Surname (可选 Optional)</label>
          <input 
            type="text" 
            id="surname" 
            name="surname" 
            placeholder="例如：张、李、王 e.g. Zhang, Li, Wang"
            maxlength="2"
          />
          <small class="form-hint">留空则随机生成姓氏 Leave blank for random surname</small>
        </div>

        <div class="form-group">
          <label for="expectations">取名期望 Name Expectations (可选 Optional)</label>
          <textarea 
            id="expectations" 
            name="expectations" 
            placeholder="例如：希望聪明、平安健康、事业有成 e.g. intelligent, healthy, successful"
            maxlength="200"
            rows="3"
          ></textarea>
          <small class="form-hint" id="char-counter">剩余字符 Characters remaining: 200</small>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" id="generate-btn">
            生成姓名 Generate Names
          </button>
          <button type="button" class="btn btn-secondary hidden" id="regenerate-btn">
            重新生成 Regenerate
          </button>
        </div>
      </form>
    `;
  }

  attachEventListeners() {
    const form = document.getElementById('name-criteria-form');
    const generateBtn = document.getElementById('generate-btn');
    const regenerateBtn = document.getElementById('regenerate-btn');
    const expectationsField = document.getElementById('expectations');
    const charCounter = document.getElementById('char-counter');

    // Character counter for expectations field
    if (expectationsField && charCounter) {
      expectationsField.addEventListener('input', (e) => {
        const remaining = 200 - e.target.value.length;
        charCounter.textContent = `剩余字符 Characters remaining: ${remaining}`;
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const criteria = {
        gender: formData.get('gender'),
        culture: formData.get('culture'),
        surname: formData.get('surname') || undefined,
        expectations: formData.get('expectations')?.trim() || undefined
      };

      this.currentCriteria = criteria;
      
      // Disable button during generation
      generateBtn.disabled = true;
      generateBtn.textContent = '生成中... Generating...';

      try {
        await this.onSubmit(criteria);
        
        // Show regenerate button
        regenerateBtn.classList.remove('hidden');
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = '生成姓名 Generate Names';
      }
    });

    regenerateBtn.addEventListener('click', async () => {
      if (!this.currentCriteria) return;

      regenerateBtn.disabled = true;
      regenerateBtn.textContent = '重新生成中... Regenerating...';

      try {
        await this.onSubmit(this.currentCriteria);
      } catch (error) {
        console.error('Regeneration error:', error);
      } finally {
        regenerateBtn.disabled = false;
        regenerateBtn.textContent = '重新生成 Regenerate';
      }
    });
  }

  /**
   * Get current form values
   * @returns {Object}
   */
  getCriteria() {
    const form = document.getElementById('name-criteria-form');
    const formData = new FormData(form);
    
    return {
      gender: formData.get('gender'),
      culture: formData.get('culture')
    };
  }

  /**
   * Reset form to initial state
   */
  reset() {
    const form = document.getElementById('name-criteria-form');
    form.reset();
    
    const regenerateBtn = document.getElementById('regenerate-btn');
    regenerateBtn.classList.add('hidden');
    
    this.currentCriteria = null;
  }

  /**
   * Show validation error
   * @param {string} message
   */
  showError(message) {
    // Could enhance with inline error display
    alert(message);
  }
}
