# Feature Specification: Admin User & History Management

**Feature Branch**: `004-admin-management`  
**Created**: 2025-01-21  
**Status**: Draft  
**Input**: User description: "增加一个管理员的功能，能够管理用户和用户的历史取名，可以增删查。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin User Management (Priority: P1)

管理员可以查看所有注册用户列表，并执行删除用户操作。删除用户时，系统会同时清除该用户的所有历史记录。

**Why this priority**: 用户管理是管理员功能的核心，必须首先实现才能确保系统的可管理性和数据清理能力。

**Independent Test**: 管理员登录后可以访问用户列表页面，查看所有用户信息（邮箱、注册时间、生成记录数），并能成功删除指定用户。

**Acceptance Scenarios**:

1. **Given** 管理员已登录系统，**When** 访问管理员面板，**Then** 显示所有注册用户列表（邮箱、注册时间、记录数）
2. **Given** 管理员查看用户列表，**When** 点击删除用户按钮并确认，**Then** 用户及其所有历史记录被删除，列表更新
3. **Given** 管理员试图删除用户，**When** 网络失败或权限不足，**Then** 显示错误信息，用户未被删除

---

### User Story 2 - View User Generation History (Priority: P2)

管理员可以查看任意用户的姓名生成历史记录，包括生成时间、条件、生成的姓名和英文名。

**Why this priority**: 查看用户历史记录有助于了解用户行为、调试问题和提供支持。

**Independent Test**: 管理员可以点击用户列表中的任一用户，查看该用户完整的生成历史，包括所有详细信息。

**Acceptance Scenarios**:

1. **Given** 管理员在用户列表页面，**When** 点击某用户的"查看历史"按钮，**Then** 显示该用户所有生成记录
2. **Given** 管理员查看用户历史，**When** 展开某条记录，**Then** 显示完整的姓名列表、条件、英文名推荐
3. **Given** 用户没有任何历史记录，**When** 管理员查看该用户历史，**Then** 显示"该用户暂无生成记录"

---

### User Story 3 - Delete User Generation Records (Priority: P3)

管理员可以删除指定用户的单条或全部历史记录，用于数据清理或隐私保护。

**Why this priority**: 数据清理功能是可选的增强功能，优先级低于基本的查看和用户管理。

**Independent Test**: 管理员可以在用户历史页面中选择单条记录删除，或批量清空该用户所有记录。

**Acceptance Scenarios**:

1. **Given** 管理员查看某用户历史记录，**When** 点击删除单条记录并确认，**Then** 该记录被删除，列表更新
2. **Given** 管理员查看某用户历史记录，**When** 点击"清空全部"并确认，**Then** 该用户所有记录被删除
3. **Given** 管理员删除记录，**When** 数据库错误或权限不足，**Then** 显示错误信息，记录未被删除

---

### User Story 4 - Admin Authentication (Priority: P1)

系统区分普通用户和管理员用户，只有管理员账户可以访问管理面板。

**Why this priority**: 权限控制是安全的基础，必须在实现任何管理功能之前完成。

**Independent Test**: 普通用户无法访问管理面板，只有指定管理员账户可以登录并访问。

**Acceptance Scenarios**:

1. **Given** 普通用户已登录，**When** 尝试访问管理面板URL，**Then** 显示"权限不足"或重定向到首页
2. **Given** 管理员用户已登录，**When** 访问管理面板URL，**Then** 成功显示管理界面
3. **Given** 未登录用户，**When** 尝试访问管理面板，**Then** 重定向到登录页面

---

### Edge Cases

- 如果管理员删除正在登录的用户会怎样？（应显示确认对话框并警告）
- 如果同时有多个管理员操作同一用户数据会怎样？（使用数据库事务保证一致性）
- 如果用户有大量历史记录（如1000+条）如何处理？（分页显示，每页50条）
- 管理员能否删除自己的账号？（应禁止或显示警告）
- 如何防止非管理员通过API直接访问管理功能？（服务端验证管理员角色）

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统必须提供管理员角色标识机制（在数据库中标记特定用户为管理员）
- **FR-002**: 系统必须提供管理员专用面板UI，包含用户管理和历史查看功能
- **FR-003**: 管理员必须能够查看所有注册用户列表，包括邮箱、注册时间、生成记录总数
- **FR-004**: 管理员必须能够删除指定用户及其所有关联数据（级联删除）
- **FR-005**: 管理员必须能够查看任意用户的完整生成历史记录
- **FR-006**: 管理员必须能够删除指定用户的单条历史记录
- **FR-007**: 管理员必须能够清空指定用户的所有历史记录
- **FR-008**: 系统必须在执行删除操作前显示确认对话框
- **FR-009**: 普通用户不得访问管理员面板（前端和后端双重验证）
- **FR-010**: 所有管理员操作必须记录日志（操作类型、时间、目标用户）
- **FR-011**: 用户列表和历史记录必须支持分页显示（每页最多50条）
- **FR-012**: 管理员界面必须显示操作结果反馈（成功/失败提示）

### Key Entities

- **Admin User**: 具有管理员权限的用户账户，通过数据库字段或角色表标识
- **User**: 普通注册用户，包含邮箱、注册时间、生成记录统计
- **Generation History**: 用户的姓名生成记录，包含条件、姓名列表、时间戳
- **Admin Action Log**: 管理员操作日志，记录操作类型、时间、目标用户ID、操作结果

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 管理员可以在3次点击内完成查看任一用户的历史记录
- **SC-002**: 管理员删除用户操作在5秒内完成（包括级联删除所有历史记录）
- **SC-003**: 普通用户100%无法访问管理员面板（通过权限验证拦截）
- **SC-004**: 所有管理员删除操作必须显示确认对话框，防止误操作
- **SC-005**: 用户列表支持至少1000个用户的流畅浏览（分页加载）
- **SC-006**: 管理员操作日志准确记录100%的增删查操作

## Assumptions

- 初始管理员账户通过数据库直接设置或环境变量配置
- 管理员数量较少（通常1-5个），不需要复杂的角色权限系统
- 管理员面板仅在Web界面提供，暂不需要移动端支持
- 删除用户时自动级联删除所有关联数据（不提供恢复功能）

## Out of Scope

以下功能不在本次实现范围内：

- 用户数据导出功能（CSV/Excel）
- 管理员权限分级（如超级管理员 vs 普通管理员）
- 用户数据统计报表（图表、趋势分析）
- 用户编辑功能（修改邮箱、重置密码）
- 批量用户操作（批量删除、批量导入）
- 审计日志的详细查询和筛选功能

## Dependencies

- Supabase 数据库已配置并运行
- 用户认证系统已实现（`auth.users` 表）
- `saved_generations` 表已存在且包含用户历史记录
- 前端路由系统（用于管理员面板独立页面）

## Technical Considerations *(optional)*

### Database Schema Changes

需要为 Supabase 添加管理员标识：

**方案 1**: 在 `auth.users` 表添加 metadata
```sql
-- 通过 user metadata 标识管理员
-- 在用户注册或更新时设置 { "role": "admin" }
```

**方案 2**: 创建独立的角色表（推荐）
```sql
CREATE TABLE user_roles (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id)
);

-- 创建索引
CREATE INDEX user_roles_role_idx ON user_roles(role);
```

### Security

- 所有管理员API端点必须验证 `auth.uid()` 是否具有管理员角色
- RLS 策略应允许管理员查询所有用户数据
- 前端路由守卫检查管理员权限，后端API再次验证

### Performance

- 用户列表使用分页查询（LIMIT + OFFSET）
- 用户统计信息（记录数）使用聚合查询或缓存
- 大量数据删除使用数据库级联删除优化性能

