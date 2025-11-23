# Implementation Plan: Admin User & History Management

**Feature**: 004-admin-management  
**Created**: 2025-01-21  
**Tech Stack**: Vite + Vanilla JavaScript + Supabase

## Overview

实现管理员功能，允许管理员查看和管理所有用户及其历史记录。包括用户列表、历史查看、删除操作和权限控制。

## Architecture

### Frontend Components

- **AdminPanel.js**: 管理员主面板容器
- **AdminUserList.js**: 用户列表显示和管理
- **AdminUserHistory.js**: 用户历史记录查看器
- **AdminService.js**: 管理员 API 调用服务

### Backend (Supabase)

- **user_roles 表**: 存储用户角色（admin/user）
- **RLS 策略**: 管理员可查看所有数据
- **级联删除**: 删除用户时自动删除关联记录

### Routing

- `/admin` - 管理员面板入口（需权限验证）
- 前端路由守卫 + 后端 RLS 双重验证

## Implementation Phases

### Phase 1: Database & Auth Setup (P1)

**目标**: 建立管理员角色机制和数据库结构

- [ ] 创建 `user_roles` 表
- [ ] 添加 RLS 策略允许管理员查询所有用户数据
- [ ] 创建初始管理员账户
- [ ] 实现管理员权限验证函数

**SQL Scripts**:
```sql
-- user_roles 表
CREATE TABLE user_roles (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id)
);

-- 索引
CREATE INDEX user_roles_role_idx ON user_roles(role);

-- RLS 策略
ALTER TABLE saved_generations ENABLE ROW LEVEL SECURITY;

-- 管理员可查看所有数据
CREATE POLICY "Admins can view all generations"
  ON saved_generations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- 管理员可删除所有数据  
CREATE POLICY "Admins can delete all generations"
  ON saved_generations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );
```

### Phase 2: Admin Service Layer (P1)

**目标**: 创建管理员 API 调用服务

**文件**: `src/services/AdminService.js`

- [ ] `checkAdminRole()` - 验证当前用户是否为管理员
- [ ] `getAllUsers()` - 获取所有用户列表（含统计）
- [ ] `deleteUser(userId)` - 删除用户及关联数据
- [ ] `getUserGenerations(userId)` - 获取指定用户历史
- [ ] `deleteUserGeneration(generationId)` - 删除单条记录
- [ ] `deleteAllUserGenerations(userId)` - 清空用户历史

**关键实现**:
```javascript
class AdminService {
  async checkAdminRole() {
    // 查询 user_roles 表验证角色
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', supabase.auth.user()?.id)
      .single();
    return data?.role === 'admin';
  }
  
  async getAllUsers() {
    // 获取用户列表 + 统计信息
    // LEFT JOIN 统计生成记录数
  }
}
```

### Phase 3: Admin Panel UI (P1)

**目标**: 创建管理员面板主界面

**文件**: `src/ui/AdminPanel.js`

- [ ] 面板容器和导航
- [ ] 权限检查和重定向
- [ ] 子视图切换（用户列表/历史查看）
- [ ] 全局错误处理

**UI 结构**:
```
┌─────────────────────────────────────┐
│ Admin Panel                    [X]  │
├─────────────────────────────────────┤
│ [用户列表] [操作日志]              │
├─────────────────────────────────────┤
│ <当前视图内容>                      │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

### Phase 4: User List Component (P1)

**目标**: 实现用户列表显示和删除功能

**文件**: `src/ui/AdminUserList.js`

- [ ] 用户列表表格（邮箱、注册时间、记录数）
- [ ] 分页控件（每页50条）
- [ ] 删除用户按钮和确认对话框
- [ ] 查看历史按钮
- [ ] 搜索/筛选功能（可选）

**表格列**:
- 邮箱
- 注册时间
- 生成记录数
- 操作（查看历史 | 删除）

### Phase 5: User History Viewer (P2)

**目标**: 显示指定用户的历史记录

**文件**: `src/ui/AdminUserHistory.js`

- [ ] 复用 HistoryView 组件逻辑
- [ ] 显示用户信息头部
- [ ] 历史记录列表（展开/收起）
- [ ] 单条删除按钮
- [ ] 清空全部按钮
- [ ] 返回用户列表按钮

### Phase 6: Delete Operations (P3)

**目标**: 实现删除功能和确认对话框

- [ ] 删除用户确认对话框
- [ ] 删除单条记录确认
- [ ] 清空历史确认
- [ ] 级联删除验证
- [ ] 操作成功/失败反馈

**确认对话框**:
```javascript
const confirmed = await showConfirmDialog(
  '删除用户',
  `确定要删除用户 ${email} 及其所有数据吗？此操作不可恢复。`,
  { danger: true }
);
```

### Phase 7: Integration & Access Control (P1)

**目标**: 集成管理员入口和权限控制

- [ ] 在用户菜单中添加"管理面板"入口（仅管理员可见）
- [ ] 创建路由守卫检查管理员权限
- [ ] 非管理员访问时重定向
- [ ] 更新 main.js 集成管理面板

**路由守卫**:
```javascript
async function initAdminPanel() {
  const isAdmin = await adminService.checkAdminRole();
  if (!isAdmin) {
    window.location.href = '/';
    return;
  }
  // 初始化管理面板
}
```

### Phase 8: Styling & Polish (P3)

**目标**: 完善UI和用户体验

- [ ] 管理面板专用样式
- [ ] 表格样式和响应式
- [ ] 加载状态指示器
- [ ] 空状态提示
- [ ] 错误状态显示

## Testing Checklist

### Unit Testing
- [ ] AdminService 所有方法测试
- [ ] 权限验证逻辑测试
- [ ] 数据查询正确性测试

### Integration Testing
- [ ] 管理员登录并访问面板
- [ ] 查看用户列表（显示统计）
- [ ] 删除用户（验证级联删除）
- [ ] 查看用户历史
- [ ] 删除单条历史记录
- [ ] 清空用户所有历史
- [ ] 普通用户无法访问管理面板
- [ ] 未登录用户重定向

### Edge Cases
- [ ] 删除当前登录的用户
- [ ] 管理员删除自己
- [ ] 大量用户（1000+）分页性能
- [ ] 大量历史记录（1000+）分页性能
- [ ] 网络错误处理
- [ ] 权限验证失败处理

## File Structure

```
src/
├── services/
│   └── AdminService.js          # 管理员 API 服务
├── ui/
│   ├── AdminPanel.js            # 管理面板容器
│   ├── AdminUserList.js         # 用户列表组件
│   └── AdminUserHistory.js      # 用户历史查看器
└── main.js                      # 集成管理面板入口

public/
└── styles.css                   # 添加管理面板样式
```

## Dependencies

- Supabase 数据库和认证系统
- 现有的 HistoryView 组件（可复用逻辑）
- UserMenu 组件（添加管理入口）

## Migration Path

1. 运行数据库迁移脚本创建 user_roles 表
2. 手动设置初始管理员账户
3. 部署管理面板功能
4. 通知管理员新功能上线

## Security Considerations

- ✅ 前端路由守卫（防止 URL 直接访问）
- ✅ 后端 RLS 策略（数据库层面验证）
- ✅ 删除操作需要确认对话框
- ✅ 所有管理员操作记录日志（FR-010）
- ✅ 防止管理员删除自己（显示警告）

## Performance Optimizations

- 用户列表分页（LIMIT 50）
- 历史记录分页（LIMIT 50）
- 使用索引加速角色查询
- 统计信息使用聚合查询或物化视图（可选）

## Success Metrics

参照 spec.md 中的 Success Criteria：
- SC-001: 3次点击内查看用户历史 ✓
- SC-002: 5秒内完成删除用户 ✓
- SC-003: 100%权限验证 ✓
- SC-004: 所有删除操作有确认 ✓
- SC-005: 支持1000+用户 ✓
- SC-006: 100%操作日志记录 ✓
