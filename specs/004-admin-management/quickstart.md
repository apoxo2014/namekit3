# Admin Feature Setup Guide

## 快速开始 Quick Start

### 1. 运行数据库迁移

在 Supabase SQL Editor 中运行 `database-setup.sql`：

```bash
# 文件位置
specs/004-admin-management/database-setup.sql
```

### 2. 创建第一个管理员账户

**步骤 A**: 先正常注册一个账户（通过应用前端）

**步骤 B**: 在 Supabase SQL Editor 中运行：

```sql
-- 替换 YOUR_EMAIL 为你注册的邮箱
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users 
WHERE email = 'YOUR_EMAIL@example.com';
```

**步骤 C**: 刷新应用页面，重新登录

现在你应该在用户菜单中看到 👑 管理员标识和"管理面板"选项！

### 3. 测试管理功能

1. **查看用户列表**：点击"管理面板" → 查看所有注册用户
2. **查看用户历史**：点击任一用户的"📋 历史"按钮
3. **删除记录**：在历史页面中删除单条或全部记录
4. **删除用户**：在用户列表中点击"🗑️ 删除"（管理员账户不可删除）

## 权限控制

### 前端保护
- 非管理员用户看不到"管理面板"选项
- 非管理员尝试访问会显示"权限不足"

### 后端保护 (RLS)
- 所有管理员API调用都需要验证 `user_roles` 表
- RLS 策略确保只有管理员可以查询所有用户数据
- 非管理员无法绕过前端直接访问数据

## 常见问题

### Q: 管理员看不到"管理面板"选项？
**A**: 
1. 确认已运行数据库迁移
2. 确认 `user_roles` 表中有该用户记录且 `role = 'admin'`
3. 刷新页面并重新登录
4. 检查浏览器控制台是否有错误

### Q: 删除用户后用户仍然可以登录？
**A**: 
当前版本只删除用户的关联数据（生成记录、角色），不删除 `auth.users` 表中的账户。
如需完全删除用户账户，请：
1. 在 Supabase Dashboard → Authentication → Users 中手动删除
2. 或使用 Supabase Admin API (需要 service role key)

### Q: 如何添加更多管理员？
**A**: 
```sql
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users 
WHERE email = 'new-admin@example.com';
```

### Q: 如何移除管理员权限？
**A**: 
```sql
UPDATE user_roles SET role = 'user'
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
```

## 安全建议

1. **保护管理员账户**：使用强密码
2. **最小权限原则**：只给必要的人管理员权限
3. **定期审计**：检查 `user_roles` 表确保没有未授权的管理员
4. **日志记录**：所有删除操作都应被记录（当前版本仅前端日志）

## 功能限制（当前版本）

- ❌ 无法编辑用户信息（邮箱、密码）
- ❌ 无法批量操作
- ❌ 无法导出数据
- ❌ 操作日志未持久化到数据库
- ❌ 无法恢复已删除数据

## 后续改进计划

- [ ] 添加操作日志持久化（audit_logs 表）
- [ ] 支持批量用户操作
- [ ] 数据导出功能（CSV/JSON）
- [ ] 管理员权限分级
- [ ] 用户搜索和筛选
- [ ] 统计报表和可视化
