/**
 * AdminService - Admin panel API service
 * Handles admin operations: user management, history viewing, deletions
 */

class AdminService {
  constructor(supabaseService) {
    this.supabase = supabaseService;
    this.isAdmin = false;
    this.checkedRole = false;
  }

  /**
   * Check if current user has admin role
   * @returns {Promise<boolean>}
   */
  async checkAdminRole() {
    if (this.checkedRole) {
      return this.isAdmin;
    }

    try {
      const user = this.supabase.getCurrentUser();
      
      if (!user) {
        this.isAdmin = false;
        this.checkedRole = true;
        return false;
      }

      const { data, error } = await this.supabase.supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Admin role check error:', error);
        this.isAdmin = false;
      } else {
        this.isAdmin = data?.role === 'admin';
      }

      this.checkedRole = true;
      return this.isAdmin;
    } catch (error) {
      console.error('Admin role check failed:', error);
      this.isAdmin = false;
      this.checkedRole = true;
      return false;
    }
  }

  /**
   * Reset admin role cache (call after login/logout)
   */
  resetCache() {
    this.isAdmin = false;
    this.checkedRole = false;
  }

  /**
   * Get all users with statistics
   * @param {number} page - Page number (0-indexed)
   * @param {number} pageSize - Number of users per page
   * @returns {Promise<Array>}
   */
  async getAllUsers(page = 0, pageSize = 50) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    // Get all users from saved_generations
    const { data: generations, error } = await this.supabase.supabase
      .from('saved_generations')
      .select('user_id, created_at');

    if (error) throw error;

    // Group by user_id and count
    const userMap = new Map();
    
    if (generations) {
      generations.forEach(gen => {
        if (!userMap.has(gen.user_id)) {
          userMap.set(gen.user_id, {
            user_id: gen.user_id,
            generation_count: 0,
            first_generation: gen.created_at
          });
        }
        const userData = userMap.get(gen.user_id);
        userData.generation_count++;
      });
    }

    // Get user details
    const userIds = Array.from(userMap.keys());
    const users = [];
    
    for (const userId of userIds) {
      const userData = userMap.get(userId);
      
      // Check if admin
      const { data: roleData } = await this.supabase.supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();
      
      // Get current user to check if it's self (we can show email for self)
      const currentUser = this.supabase.getCurrentUser();
      let displayEmail = userId.substring(0, 8) + '...'; // Show first 8 chars of UUID
      
      if (currentUser && currentUser.id === userId) {
        displayEmail = `${currentUser.email} (You)`;
      } else {
        displayEmail = `User ${userId.substring(0, 8)}`;
      }
      
      users.push({
        id: userId,
        email: displayEmail,
        created_at: userData.first_generation,
        generation_count: userData.generation_count,
        role: roleData?.role || 'user'
      });
    }

    // Sort by generation count
    users.sort((a, b) => b.generation_count - a.generation_count);

    // Pagination
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedUsers = users.slice(start, end);

    return {
      users: paginatedUsers,
      total: users.length,
      page,
      pageSize,
      totalPages: Math.ceil(users.length / pageSize)
    };
  }

  /**
   * Get user's generation history
   * @param {string} userId - User UUID
   * @param {number} page - Page number
   * @param {number} pageSize - Number of records per page
   * @returns {Promise<Object>}
   */
  async getUserGenerations(userId, page = 0, pageSize = 50) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const start = page * pageSize;
    const end = start + pageSize - 1;

    const { data, error, count } = await this.supabase.supabase
      .from('saved_generations')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(start, end);

    if (error) throw error;

    return {
      generations: data || [],
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize)
    };
  }

  /**
   * Delete a user and all their data
   * @param {string} userId - User UUID
   * @returns {Promise<void>}
   */
  async deleteUser(userId) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    // Get current user to prevent self-deletion
    const { data: { user } } = await this.supabase.supabase.auth.getUser();
    if (user && user.id === userId) {
      throw new Error('Cannot delete your own admin account');
    }

    // Delete user's generations (cascade will handle this, but we do it explicitly)
    const { error: genError } = await supabase
      .from('saved_generations')
      .delete()
      .eq('user_id', userId);

    if (genError) throw genError;

    // Delete user role
    const { error: roleError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);

    if (roleError) console.warn('Role deletion warning:', roleError);

    // Note: Deleting from auth.users requires admin API or service role
    // For now, we just delete associated data
    // In production, you'd use Supabase Admin API or service role
    
    return { success: true };
  }

  /**
   * Delete a single generation record
   * @param {string} generationId - Generation UUID
   * @returns {Promise<void>}
   */
  async deleteGeneration(generationId) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const { error } = await supabase
      .from('saved_generations')
      .delete()
      .eq('id', generationId);

    if (error) throw error;
  }

  /**
   * Delete all generations for a user
   * @param {string} userId - User UUID
   * @returns {Promise<number>} Number of deleted records
   */
  async deleteAllUserGenerations(userId) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    const { data, error } = await supabase
      .from('saved_generations')
      .delete()
      .eq('user_id', userId)
      .select();

    if (error) throw error;

    return data?.length || 0;
  }

  /**
   * Get user details by ID
   * @param {string} userId - User UUID
   * @returns {Promise<Object>}
   */
  async getUserDetails(userId) {
    const isAdmin = await this.checkAdminRole();
    if (!isAdmin) {
      throw new Error('Unauthorized: Admin access required');
    }

    // Get generation count
    const { data: generations, error } = await this.supabase.supabase
      .from('saved_generations')
      .select('created_at')
      .eq('user_id', userId);

    if (error) throw error;

    // Get role
    const { data: roleData } = await this.supabase.supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single();

    // Display email
    const currentUser = this.supabase.getCurrentUser();
    let displayEmail = `User ${userId.substring(0, 8)}`;
    
    if (currentUser && currentUser.id === userId) {
      displayEmail = `${currentUser.email} (You)`;
    }

    return {
      id: userId,
      email: displayEmail,
      created_at: generations?.[0]?.created_at || new Date().toISOString(),
      generation_count: generations?.length || 0,
      role: roleData?.role || 'user'
    };
  }
}

// Export class (will be instantiated in main.js)
export default AdminService;
