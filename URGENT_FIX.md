# 紧急修复 - 立即在 Supabase 中运行此 SQL

## 复制以下 SQL 并在 Supabase SQL Editor 中运行：

```sql
-- 删除现有的所有策略
DROP POLICY IF EXISTS "Users can view own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON public.saved_generations;
DROP POLICY IF EXISTS "Users can update own generations" ON public.saved_generations;

-- 重新创建策略（带 TO authenticated）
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

CREATE POLICY "Users can update own generations"
  ON public.saved_generations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

## 运行步骤：

1. 打开 https://app.supabase.com
2. 选择您的项目
3. 点击左侧 "SQL Editor"
4. 点击 "New query"
5. 粘贴上面的 SQL
6. 点击 "Run" 或按 Ctrl+Enter

## 验证：

运行成功后，您应该看到类似这样的输出：
```
DROP POLICY
DROP POLICY
DROP POLICY
DROP POLICY
CREATE POLICY
CREATE POLICY
CREATE POLICY
CREATE POLICY
```

然后刷新浏览器，重新登录并生成名字。数据应该能成功保存到 Supabase！
