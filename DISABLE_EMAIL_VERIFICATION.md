# 禁用 Supabase 邮箱验证（开发环境）

## 问题

默认情况下，Supabase 要求新用户通过邮箱验证链接确认账号，这对开发测试不方便。

## 解决方案：禁用邮箱验证

### 步骤 1：进入 Authentication 设置

1. 打开 Supabase 仪表板：https://app.supabase.com
2. 选择您的项目
3. 点击左侧菜单 **"Authentication"**
4. 点击 **"Providers"** 标签

### 步骤 2：配置 Email Provider

1. 找到 **"Email"** provider
2. 点击右侧的编辑图标 ✏️
3. 向下滚动找到 **"Confirm email"** 选项
4. **关闭** "Confirm email" 开关
5. 点击 **"Save"** 保存

### 步骤 3：测试

现在注册新用户时：
- ✅ 无需邮箱验证
- ✅ 注册后立即可用
- ✅ 自动登录

## 查看已注册用户

### 在 Supabase 仪表板中

1. 点击左侧 **"Authentication"**
2. 点击 **"Users"** 标签
3. 查看所有已注册用户列表

### 使用 SQL 查询

在 SQL Editor 中运行：

```sql
-- 查看所有用户
SELECT id, email, created_at, confirmed_at, last_sign_in_at
FROM auth.users
ORDER BY created_at DESC;

-- 统计用户数量
SELECT COUNT(*) as total_users FROM auth.users;

-- 查看特定用户的保存记录
SELECT u.email, COUNT(sg.id) as saved_count
FROM auth.users u
LEFT JOIN public.saved_generations sg ON u.id = sg.user_id
GROUP BY u.email;
```

## 生产环境建议

⚠️ **重要**：在生产环境中应该**启用**邮箱验证！

禁用邮箱验证仅适用于：
- 开发环境
- 测试环境
- 内部工具

生产环境应该：
1. ✅ 启用邮箱验证
2. ✅ 配置邮件模板
3. ✅ 使用自定义域名发送邮件
4. ✅ 设置密码强度要求

## 当前用户表结构

Supabase 的 `auth.users` 表包含：

- `id` (UUID) - 用户唯一标识
- `email` - 用户邮箱
- `encrypted_password` - 加密的密码
- `created_at` - 注册时间
- `confirmed_at` - 邮箱确认时间
- `last_sign_in_at` - 最后登录时间
- `email_confirmed_at` - 邮箱确认时间戳

这个表由 Supabase 自动管理，不需要手动创建。

## 验证注册成功

注册新用户后，检查：

1. **浏览器控制台**：
   ```
   Sign up success, currentUser set to: {...}
   ```

2. **Supabase 仪表板**：
   - Authentication → Users
   - 应该能看到新用户

3. **尝试登录**：
   - 退出登录
   - 使用刚注册的邮箱和密码登录
   - 应该能成功登录
