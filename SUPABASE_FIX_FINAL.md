# Supabase RLS 最终修复方案

## 问题诊断

RLS 策略一直报错 42501，说明策略验证失败。可能原因：
1. `auth.uid()` 在插入时返回 NULL
2. 策略中的条件不匹配
3. 需要使用不同的策略写法

## 解决方案：使用 service_role 绕过 RLS（临时）

### 方案 A：临时禁用 RLS（快速测试）

在 Supabase SQL Editor 运行：

```sql
-- 完全禁用 RLS
ALTER TABLE public.saved_generations DISABLE ROW LEVEL SECURITY;
```

这样可以立即测试应用是否工作。数据会成功保存，但**所有用户都能看到所有数据**。

### 方案 B：使用正确的 RLS 策略（推荐）

问题可能是我们需要在策略中直接引用 `auth.uid()`，而不是在 WITH CHECK 中比较。

```sql
-- 1. 清理所有策略
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.saved_generations;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.saved_generations;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON public.saved_generations;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON public.saved_generations;

-- 2. 确保 RLS 启用
ALTER TABLE public.saved_generations ENABLE ROW LEVEL SECURITY;

-- 3. 创建最简单的策略（允许 authenticated 用户操作）
CREATE POLICY "authenticated_all" ON public.saved_generations
  TO authenticated
  USING (true)
  WITH CHECK (true);
```

⚠️ 注意：这个策略允许所有已登录用户看到所有数据。仅用于测试！

### 方案 C：检查并修复 user_id 类型

运行此诊断查询：

```sql
-- 检查表结构
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'saved_generations';

-- 检查当前用户
SELECT auth.uid() as my_user_id, auth.role() as my_role;

-- 尝试手动插入
INSERT INTO public.saved_generations (user_id, criteria, names)
VALUES (
  auth.uid(),
  '{"test": true}'::jsonb,
  '[]'::jsonb
);
```

如果手动插入成功，说明问题在应用代码。如果失败，说明 RLS 策略确实有问题。

## 立即行动

**第一步：运行方案 A（禁用 RLS）**

```sql
ALTER TABLE public.saved_generations DISABLE ROW LEVEL SECURITY;
```

然后刷新浏览器测试。如果成功保存，我们再来修复 RLS。

**如果方案 A 成功，再运行方案 B（简单策略）**

```sql
ALTER TABLE public.saved_generations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_all" ON public.saved_generations;

CREATE POLICY "authenticated_all" ON public.saved_generations
  TO authenticated
  USING (true)
  WITH CHECK (true);
```

测试成功后，我们再改进策略让每个用户只能看到自己的数据。
