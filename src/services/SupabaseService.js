/**
 * SupabaseService - Cloud database and authentication
 * Uses Supabase CDN (no npm install required)
 */

class SupabaseService {
  constructor() {
    this.supabase = null;
    this.initialized = false;
    this.currentUser = null;
  }

  /**
   * Initialize Supabase client
   */
  async initialize() {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your-project')) {
      console.warn('Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
      console.warn('See SUPABASE_SETUP.md for instructions');
      return false;
    }

    try {
      // Load Supabase from CDN
      if (!window.supabase) {
        throw new Error('Supabase CDN not loaded');
      }

      this.supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
      
      // Get current session
      const { data: { session } } = await this.supabase.auth.getSession();
      if (session) {
        this.currentUser = session.user;
      }

      // Listen for auth changes
      this.supabase.auth.onAuthStateChange((_event, session) => {
        this.currentUser = session?.user || null;
      });

      this.initialized = true;
      console.log('Supabase initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize Supabase:', error);
      return false;
    }
  }

  /**
   * Sign up new user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>}
   */
  async signUp(email, password) {
    if (!this.initialized) {
      throw new Error('Supabase not initialized');
    }

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          email_confirmed: true // 尝试自动确认
        }
      }
    });

    if (error) throw error;
    
    // Update current user immediately
    this.currentUser = data.user;
    console.log('Sign up success, currentUser set to:', this.currentUser);
    console.log('User confirmed:', data.user?.confirmed_at);
    
    // 如果用户需要邮箱验证
    if (data.user && !data.user.confirmed_at) {
      console.warn('Email verification required. Check your email.');
    }
    
    return data;
  }

  /**
   * Sign in user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>}
   */
  async signIn(email, password) {
    if (!this.initialized) {
      throw new Error('Supabase not initialized');
    }

    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    
    // Update current user immediately
    this.currentUser = data.user;
    console.log('Sign in success, currentUser set to:', this.currentUser);
    
    return data;
  }

  /**
   * Sign out current user
   */
  async signOut() {
    if (!this.initialized) return;

    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
    
    this.currentUser = null;
  }

  /**
   * Get current user
   * @returns {Object|null}
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Check if user is logged in
   * @returns {boolean}
   */
  isLoggedIn() {
    return this.currentUser !== null;
  }

  /**
   * Save generation to cloud
   * @param {Object} generation
   * @returns {Promise<Object>}
   */
  async saveGeneration(generation) {
    if (!this.initialized || !this.currentUser) {
      throw new Error('User not logged in');
    }

    console.log('Saving to Supabase with user_id:', this.currentUser.id);
    
    const dataToInsert = {
      user_id: this.currentUser.id,
      criteria: generation.criteria,
      names: generation.names
    };
    
    console.log('Data to insert:', dataToInsert);

    const { data, error } = await this.supabase
      .from('saved_generations')
      .insert([dataToInsert])
      .select();

    if (error) {
      console.error('Supabase insert error:', error);
      throw error;
    }
    
    console.log('Supabase insert success:', data);
    return data[0];
  }

  /**
   * Get all saved generations
   * @returns {Promise<Array>}
   */
  async getGenerations() {
    if (!this.initialized) {
      throw new Error('Supabase not initialized');
    }
    
    if (!this.currentUser) {
      throw new Error('User not logged in');
    }

    if (!this.supabase) {
      throw new Error('Supabase client not available');
    }

    const { data, error } = await this.supabase
      .from('saved_generations')
      .select('*')
      .eq('user_id', this.currentUser.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return data || [];
  }

  /**
   * Delete saved generation
   * @param {string} id
   * @returns {Promise}
   */
  async deleteGeneration(id) {
    if (!this.initialized) {
      throw new Error('Supabase not initialized');
    }
    
    if (!this.currentUser) {
      throw new Error('User not logged in');
    }

    if (!this.supabase) {
      throw new Error('Supabase client not available');
    }

    const { error } = await this.supabase
      .from('saved_generations')
      .delete()
      .eq('id', id)
      .eq('user_id', this.currentUser.id);

    if (error) throw error;
  }

  /**
   * Delete all user's generations
   * @returns {Promise}
   */
  async deleteAllGenerations() {
    if (!this.initialized || !this.currentUser) {
      throw new Error('User not logged in');
    }

    const { error } = await this.supabase
      .from('saved_generations')
      .delete()
      .eq('user_id', this.currentUser.id);

    if (error) throw error;
  }

  /**
   * Update generation with English names
   * @param {string} id - Generation ID
   * @param {string} chineseName - Chinese name to update
   * @param {Array} englishNames - Array of English name objects
   * @returns {Promise}
   */
  async updateGenerationEnglishNames(id, chineseName, englishNames) {
    if (!this.initialized || !this.currentUser) {
      throw new Error('User not logged in');
    }

    // 首先获取当前记录
    const { data: currentData, error: fetchError } = await this.supabase
      .from('saved_generations')
      .select('names')
      .eq('id', id)
      .eq('user_id', this.currentUser.id)
      .single();

    if (fetchError) throw fetchError;

    // 更新 names 数组，给匹配的中文名添加英文名
    const updatedNames = currentData.names.map(name => {
      const nameScript = name.native_script || name.nativeScript;
      if (nameScript === chineseName) {
        return {
          ...name,
          englishNames: englishNames
        };
      }
      return name;
    });

    // 保存更新后的 names 数组
    const { error } = await this.supabase
      .from('saved_generations')
      .update({ names: updatedNames })
      .eq('id', id)
      .eq('user_id', this.currentUser.id);

    if (error) throw error;
  }
}

// Export singleton instance
export const supabaseService = new SupabaseService();
