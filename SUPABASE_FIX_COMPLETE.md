# Supabase RLS 修复 - 完整解决方案

## 步骤 1：完全重置表和策略

在 Supabase SQL Editor 中运行：

```sql
-- 1. 禁用 RLS
ALTER TABLE public.saved_generations DISABLE ROW LEVEL SECURITY;

-- 2. 删除所有现有策略
DROP POLICY IF EXISTS "Users can view own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can update own generations" ON public.saved_generations;

-- 3. 重新启用 RLS
ALTER TABLE public.saved_generations ENABLE ROW LEVEL SECURITY;

-- 4. 创建新策略（简化版本，使用 authenticated role）
CREATE POLICY "Enable read access for authenticated users"
  ON public.saved_generations
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Enable insert for authenticated users"
  ON public.saved_generations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Enable delete for authenticated users"
  ON public.saved_generations
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Enable update for authenticated users"
  ON public.saved_generations
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
```

## 步骤 2：验证策略

运行此查询检查策略是否正确创建：

```sql
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'saved_generations';
```

应该看到 4 行结果，每个操作（SELECT, INSERT, DELETE, UPDATE）一个策略。

## 步骤 3：测试插入

直接在 SQL Editor 中测试插入（替换 YOUR_USER_ID）：

```sql
-- 首先获取您的用户 ID
SELECT auth.uid();

-- 然后手动插入一条测试数据（用上面的 ID 替换）
INSERT INTO public.saved_generations (user_id, criteria, names)
VALUES (
  'YOUR_USER_ID_HERE'::uuid,
  '{"gender": "male"}'::jsonb,
  '[{"name": "测试"}]'::jsonb
);

-- 查看数据
SELECT * FROM public.saved_generations;
```

如果手动插入成功，说明策略配置正确。

## 步骤 4：刷新应用

- 刷新浏览器
- 重新登录
- 生成名字
- 应该能成功保存

## 如果还是失败

运行这个查询检查您的认证状态：

```sql
SELECT 
  auth.uid() as current_user_id,
  auth.role() as current_role;
```

应该返回您的用户 ID 和 'authenticated' 角色。

如果返回 NULL，说明认证令牌有问题。
