-- Admin Management Feature - Database Setup
-- Run this in Supabase SQL Editor

-- 1. Create user_roles table
CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Create index for role lookups
CREATE INDEX IF NOT EXISTS user_roles_role_idx ON user_roles(role);

-- 3. ⚠️ IMPORTANT: Replace 'your-email@example.com' with your actual admin email
-- Then run this to set yourself as admin:
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'your-email@example.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

-- 4. Add RLS policy for admins to view all generations
DROP POLICY IF EXISTS "Admins can view all" ON saved_generations;
CREATE POLICY "Admins can view all" ON saved_generations FOR SELECT
USING (
  user_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- 5. Add RLS policy for admins to delete all generations
DROP POLICY IF EXISTS "Admins can delete all" ON saved_generations;
CREATE POLICY "Admins can delete all" ON saved_generations FOR DELETE
USING (
  user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- 6. Verify setup - Check if you're an admin (should return your user_id and 'admin')
SELECT user_id, role FROM user_roles WHERE role = 'admin';

