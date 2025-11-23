# Supabase RLS Policy Fix

如果遇到 "row-level security policy" 错误，请在 Supabase SQL Editor 中运行以下 SQL：

## 方案 1：删除并重建策略（推荐）

```sql
-- 删除现有策略
DROP POLICY IF EXISTS "Users can view own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON public.saved_generations;

-- 重新创建策略（更宽松的版本）
CREATE POLICY "Users can view own generations"
  ON public.saved_generations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own generations"
  ON public.saved_generations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own generations"
  ON public.saved_generations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 添加更新策略
CREATE POLICY "Users can update own generations"
  ON public.saved_generations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

## 方案 2：临时禁用 RLS（仅用于调试）

⚠️ **警告**: 这会让所有用户都能看到所有数据，仅用于测试！

```sql
-- 临时禁用 RLS
ALTER TABLE public.saved_generations DISABLE ROW LEVEL SECURITY;
```

测试成功后，重新启用：

```sql
-- 重新启用 RLS
ALTER TABLE public.saved_generations ENABLE ROW LEVEL SECURITY;
```

然后运行方案 1 的 SQL。

## 方案 3：检查用户认证状态

在 Supabase SQL Editor 中运行此查询来检查当前用户：

```sql
SELECT auth.uid();
```

应该返回您的用户 UUID。如果返回 NULL，说明认证有问题。

## 验证

运行以下查询检查策略：

```sql
SELECT * FROM pg_policies WHERE tablename = 'saved_generations';
```

应该看到 4 个策略（SELECT, INSERT, DELETE, UPDATE）。
