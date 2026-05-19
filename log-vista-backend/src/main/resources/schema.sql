CREATE TABLE IF NOT EXISTS logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '日志ID',
    trace_id VARCHAR(128) COMMENT '追踪ID',
    span_id VARCHAR(64) COMMENT '跨度ID',
    severity VARCHAR(16) COMMENT '日志级别(DEBUG/INFO/WARN/ERROR)',
    source VARCHAR(128) COMMENT '日志来源',
    service VARCHAR(128) COMMENT '服务名称',
    host VARCHAR(128) COMMENT '主机名',
    message TEXT COMMENT '日志消息内容',
    user_id VARCHAR(64) COMMENT '用户ID',
    duration BIGINT COMMENT '耗时(毫秒)',
    status_code INT COMMENT 'HTTP状态码',
    method VARCHAR(16) COMMENT 'HTTP方法',
    path VARCHAR(512) COMMENT '请求路径',
    user_agent TEXT COMMENT '用户代理',
    ip VARCHAR(64) COMMENT '客户端IP',
    thread_name VARCHAR(256) COMMENT '线程名称',
    class_name VARCHAR(512) COMMENT '类名',
    timestamp VARCHAR(50) COMMENT '日志时间戳',
    created_at TIMESTAMP COMMENT '创建时间'
);

CREATE TABLE IF NOT EXISTS log_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '日志源ID',
    name VARCHAR(128) NOT NULL COMMENT '日志源名称',
    type VARCHAR(32) NOT NULL COMMENT '类型(FILE/DB/API)',
    host VARCHAR(256) COMMENT '主机地址',
    port INT COMMENT '端口',
    path VARCHAR(512) COMMENT '路径',
    username VARCHAR(128) COMMENT '用户名',
    password VARCHAR(256) COMMENT '密码',
    status VARCHAR(16) DEFAULT 'ACTIVE' COMMENT '状态(ACTIVE/INACTIVE)',
    description TEXT COMMENT '描述',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间'
);

CREATE TABLE IF NOT EXISTS alert_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警规则ID',
    name VARCHAR(128) NOT NULL COMMENT '规则名称',
    severity VARCHAR(16) NOT NULL COMMENT '告警级别',
    pattern VARCHAR(512) COMMENT '匹配模式',
    threshold INT DEFAULT 1 COMMENT '阈值',
    time_window INT DEFAULT 60 COMMENT '时间窗口(秒)',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    notification_channels VARCHAR(256) COMMENT '通知渠道',
    group_id BIGINT COMMENT '告警组ID',
    description TEXT COMMENT '描述',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (group_id) REFERENCES alert_groups(id)
);

CREATE TABLE IF NOT EXISTS alert_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警历史ID',
    rule_id BIGINT COMMENT '规则ID',
    severity VARCHAR(16) COMMENT '告警级别',
    message TEXT COMMENT '告警消息',
    source VARCHAR(128) COMMENT '告警来源',
    occurred_at TIMESTAMP COMMENT '发生时间',
    resolved BOOLEAN DEFAULT FALSE COMMENT '是否已解决',
    resolved_at TIMESTAMP COMMENT '解决时间',
    created_at TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (rule_id) REFERENCES alert_rules(id)
);

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(128) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(256) NOT NULL COMMENT '密码(加密)',
    email VARCHAR(256) COMMENT '邮箱',
    role VARCHAR(32) DEFAULT 'USER' COMMENT '角色(ADMIN/USER)',
    status VARCHAR(16) DEFAULT 'ACTIVE' COMMENT '状态(ACTIVE/INACTIVE)',
    nickname VARCHAR(128) COMMENT '昵称',
    phone VARCHAR(32) COMMENT '手机号',
    department VARCHAR(128) COMMENT '部门',
    position VARCHAR(128) COMMENT '职位',
    last_login TIMESTAMP COMMENT '最后登录时间',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间'
);

INSERT IGNORE INTO users (username, password, email, role, nickname, department, position, created_at) VALUES
('admin', '$2a$10$fTaYDi7hpA6F3ICBpxT.9.OqRC7ExL/6ScN5eP3FJjoe5XJhxGqXO', 'admin@example.com', 'ADMIN', '管理员', '技术部', '系统管理员', CURRENT_TIMESTAMP),
('user', '$2a$10$fTaYDi7hpA6F3ICBpxT.9.OqRC7ExL/6ScN5eP3FJjoe5XJhxGqXO', 'user@example.com', 'USER', '普通用户', '产品部', '产品经理', CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS system_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '设置ID',
    category VARCHAR(64) NOT NULL COMMENT '分类',
    setting_key VARCHAR(128) NOT NULL COMMENT '设置键',
    setting_value TEXT COMMENT '设置值',
    description VARCHAR(512) COMMENT '描述',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_category_key (category, setting_key)
);

CREATE TABLE IF NOT EXISTS alert_groups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警组ID',
    name VARCHAR(128) NOT NULL COMMENT '告警组名称',
    description TEXT COMMENT '描述',
    status VARCHAR(16) DEFAULT 'ACTIVE' COMMENT '状态(ACTIVE/INACTIVE)',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间'
);

CREATE TABLE IF NOT EXISTS alert_group_emails (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '告警组邮箱ID',
    group_id BIGINT NOT NULL COMMENT '告警组ID',
    email VARCHAR(256) NOT NULL COMMENT '邮箱地址',
    created_at TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (group_id) REFERENCES alert_groups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sys_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '菜单ID',
    parent_id BIGINT DEFAULT 0 COMMENT '父菜单ID',
    name VARCHAR(128) NOT NULL COMMENT '菜单名称',
    path VARCHAR(512) COMMENT '路由路径',
    http_method VARCHAR(16) COMMENT 'HTTP请求方法',
    api_path VARCHAR(512) COMMENT 'API接口地址',
    icon VARCHAR(128) COMMENT '图标',
    component VARCHAR(512) COMMENT '组件路径',
    sort_order INT DEFAULT 0 COMMENT '排序号',
    type VARCHAR(16) DEFAULT 'MENU' COMMENT '类型(MENU/BUTTON)',
    permission VARCHAR(128) COMMENT '权限标识',
    status VARCHAR(16) DEFAULT 'ACTIVE' COMMENT '状态(ACTIVE/INACTIVE)',
    description TEXT COMMENT '描述',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间'
);

CREATE TABLE IF NOT EXISTS sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID',
    name VARCHAR(128) NOT NULL COMMENT '角色名称',
    code VARCHAR(64) NOT NULL UNIQUE COMMENT '角色编码',
    description TEXT COMMENT '描述',
    status VARCHAR(16) DEFAULT 'ACTIVE' COMMENT '状态(ACTIVE/INACTIVE)',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间'
);

CREATE TABLE IF NOT EXISTS sys_role_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '角色菜单关联ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    menu_id BIGINT NOT NULL COMMENT '菜单ID',
    created_at TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_id) REFERENCES sys_menu(id) ON DELETE CASCADE,
    UNIQUE KEY uk_role_menu (role_id, menu_id)
);

CREATE TABLE IF NOT EXISTS sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '用户角色关联ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    role_id BIGINT NOT NULL COMMENT '角色ID',
    created_at TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_role (user_id, role_id)
);

-- 初始化菜单数据
INSERT IGNORE INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES
(1, 0, '仪表盘', '/dashboard', NULL, NULL, 'DashboardOutlined', 'Dashboard', 1, 'MENU', 'dashboard:view', 'ACTIVE', '系统仪表盘', NOW(), NOW()),
(2, 0, '日志列表', '/logs', NULL, NULL, 'FileTextOutlined', 'LogList', 2, 'MENU', 'logs:view', 'ACTIVE', '日志查询页面', NOW(), NOW()),
(3, 0, '统计分析', '/statistics', NULL, NULL, 'BarChartOutlined', 'Statistics', 3, 'MENU', 'statistics:view', 'ACTIVE', '统计分析页面', NOW(), NOW()),
(4, 0, '告警管理', '/alerts', NULL, NULL, 'NotificationOutlined', 'Alerts', 4, 'MENU', 'alerts:view', 'ACTIVE', '告警管理页面', NOW(), NOW()),
(5, 0, '告警组', '/alert-groups', NULL, NULL, 'GroupOutlined', 'AlertGroups', 5, 'MENU', 'alertGroups:view', 'ACTIVE', '告警组管理', NOW(), NOW()),
(6, 0, '日志源', '/sources', NULL, NULL, 'DatabaseOutlined', 'LogSources', 6, 'MENU', 'sources:view', 'ACTIVE', '日志源管理', NOW(), NOW()),
(7, 0, '用户管理', '/users', NULL, NULL, 'TeamOutlined', 'UserManagement', 7, 'MENU', 'users:view', 'ACTIVE', '用户管理页面', NOW(), NOW()),
(8, 0, '角色管理', '/roles', NULL, NULL, 'KeyOutlined', 'Roles', 8, 'MENU', 'roles:view', 'ACTIVE', '角色管理页面', NOW(), NOW()),
(9, 0, '菜单配置', '/menus', NULL, NULL, 'MenuOutlined', 'Menus', 9, 'MENU', 'menus:view', 'ACTIVE', '菜单配置页面', NOW(), NOW()),
(10, 0, '系统设置', '/settings', NULL, NULL, 'SettingOutlined', 'Settings', 10, 'MENU', 'settings:view', 'ACTIVE', '系统设置页面', NOW(), NOW()),
(49, 0, '日志归档', '/archive', NULL, NULL, 'FileZipOutlined', 'Archive', 11, 'MENU', 'archive:view', 'ACTIVE', '日志归档页面', NOW(), NOW()),

-- 日志列表功能按钮
(11, 2, '查询日志', NULL, 'GET', '/api/logs', NULL, NULL, 1, 'BUTTON', 'logs:search', 'ACTIVE', '查询日志', NOW(), NOW()),
(12, 2, '查看详情', NULL, 'GET', '/api/logs/{id}', NULL, NULL, 2, 'BUTTON', 'logs:detail', 'ACTIVE', '查看日志详情', NOW(), NOW()),
(13, 2, '删除日志', NULL, 'DELETE', '/api/logs/{id}', NULL, NULL, 3, 'BUTTON', 'logs:delete', 'ACTIVE', '删除日志', NOW(), NOW()),

-- 告警管理功能按钮
(14, 4, '查看告警规则', NULL, 'GET', '/api/alerts/rules', NULL, NULL, 1, 'BUTTON', 'alertRules:view', 'ACTIVE', '查看告警规则', NOW(), NOW()),
(15, 4, '新增告警规则', NULL, 'POST', '/api/alerts/rules', NULL, NULL, 2, 'BUTTON', 'alertRules:add', 'ACTIVE', '新增告警规则', NOW(), NOW()),
(16, 4, '编辑告警规则', NULL, 'PUT', '/api/alerts/rules/{id}', NULL, NULL, 3, 'BUTTON', 'alertRules:edit', 'ACTIVE', '编辑告警规则', NOW(), NOW()),
(17, 4, '删除告警规则', NULL, 'DELETE', '/api/alerts/rules/{id}', NULL, NULL, 4, 'BUTTON', 'alertRules:delete', 'ACTIVE', '删除告警规则', NOW(), NOW()),
(18, 4, '启用/禁用规则', NULL, 'PUT', '/api/alerts/rules/{id}/toggle', NULL, NULL, 5, 'BUTTON', 'alertRules:toggle', 'ACTIVE', '启用或禁用告警规则', NOW(), NOW()),
(19, 4, '查看告警历史', NULL, 'GET', '/api/alerts/history', NULL, NULL, 6, 'BUTTON', 'alertHistory:view', 'ACTIVE', '查看告警历史', NOW(), NOW()),
(20, 4, '解决告警', NULL, 'PUT', '/api/alerts/history/{id}/resolve', NULL, NULL, 7, 'BUTTON', 'alertHistory:resolve', 'ACTIVE', '解决告警', NOW(), NOW()),
(21, 4, '批量解决告警', NULL, 'PUT', '/api/alerts/history/batch/resolve', NULL, NULL, 8, 'BUTTON', 'alertHistory:resolveBatch', 'ACTIVE', '批量解决告警', NOW(), NOW()),

-- 告警组功能按钮
(22, 5, '查看告警组', NULL, 'GET', '/api/alert-groups', NULL, NULL, 1, 'BUTTON', 'alertGroups:view', 'ACTIVE', '查看告警组', NOW(), NOW()),
(23, 5, '新增告警组', NULL, 'POST', '/api/alert-groups', NULL, NULL, 2, 'BUTTON', 'alertGroups:add', 'ACTIVE', '新增告警组', NOW(), NOW()),
(24, 5, '编辑告警组', NULL, 'PUT', '/api/alert-groups/{id}', NULL, NULL, 3, 'BUTTON', 'alertGroups:edit', 'ACTIVE', '编辑告警组', NOW(), NOW()),
(25, 5, '删除告警组', NULL, 'DELETE', '/api/alert-groups/{id}', NULL, NULL, 4, 'BUTTON', 'alertGroups:delete', 'ACTIVE', '删除告警组', NOW(), NOW()),
(26, 5, '配置邮件', NULL, 'POST', '/api/alert-groups/{id}/emails', NULL, NULL, 5, 'BUTTON', 'alertGroups:email', 'ACTIVE', '配置告警组邮件', NOW(), NOW()),

-- 日志源功能按钮
(27, 6, '查看日志源', NULL, 'GET', '/api/sources', NULL, NULL, 1, 'BUTTON', 'sources:view', 'ACTIVE', '查看日志源', NOW(), NOW()),
(28, 6, '新增日志源', NULL, 'POST', '/api/sources', NULL, NULL, 2, 'BUTTON', 'sources:add', 'ACTIVE', '新增日志源', NOW(), NOW()),
(29, 6, '编辑日志源', NULL, 'PUT', '/api/sources/{id}', NULL, NULL, 3, 'BUTTON', 'sources:edit', 'ACTIVE', '编辑日志源', NOW(), NOW()),
(30, 6, '删除日志源', NULL, 'DELETE', '/api/sources/{id}', NULL, NULL, 4, 'BUTTON', 'sources:delete', 'ACTIVE', '删除日志源', NOW(), NOW()),
(31, 6, '启用/禁用日志源', NULL, 'PUT', '/api/sources/{id}/status', NULL, NULL, 5, 'BUTTON', 'sources:toggle', 'ACTIVE', '启用或禁用日志源', NOW(), NOW()),

-- 用户管理功能按钮
(32, 7, '查看用户', NULL, 'GET', '/api/users', NULL, NULL, 1, 'BUTTON', 'users:view', 'ACTIVE', '查看用户列表', NOW(), NOW()),
(33, 7, '新增用户', NULL, 'POST', '/api/users', NULL, NULL, 2, 'BUTTON', 'users:add', 'ACTIVE', '新增用户', NOW(), NOW()),
(34, 7, '编辑用户', NULL, 'PUT', '/api/users/{id}', NULL, NULL, 3, 'BUTTON', 'users:edit', 'ACTIVE', '编辑用户', NOW(), NOW()),
(35, 7, '删除用户', NULL, 'DELETE', '/api/users/{id}', NULL, NULL, 4, 'BUTTON', 'users:delete', 'ACTIVE', '删除用户', NOW(), NOW()),
(36, 7, '启用/禁用用户', NULL, 'PUT', '/api/users/{id}/status', NULL, NULL, 5, 'BUTTON', 'users:toggle', 'ACTIVE', '启用或禁用用户', NOW(), NOW()),
(37, 7, '分配角色', NULL, 'POST', '/api/users/{id}/roles', NULL, NULL, 6, 'BUTTON', 'users:assignRole', 'ACTIVE', '为用户分配角色', NOW(), NOW()),

-- 角色管理功能按钮
(38, 8, '查看角色', NULL, 'GET', '/api/roles', NULL, NULL, 1, 'BUTTON', 'roles:view', 'ACTIVE', '查看角色列表', NOW(), NOW()),
(39, 8, '新增角色', NULL, 'POST', '/api/roles', NULL, NULL, 2, 'BUTTON', 'roles:add', 'ACTIVE', '新增角色', NOW(), NOW()),
(40, 8, '编辑角色', NULL, 'PUT', '/api/roles/{id}', NULL, NULL, 3, 'BUTTON', 'roles:edit', 'ACTIVE', '编辑角色', NOW(), NOW()),
(41, 8, '删除角色', NULL, 'DELETE', '/api/roles/{id}', NULL, NULL, 4, 'BUTTON', 'roles:delete', 'ACTIVE', '删除角色', NOW(), NOW()),
(42, 8, '配置菜单权限', NULL, 'POST', '/api/roles/{id}/menus', NULL, NULL, 5, 'BUTTON', 'roles:assignMenu', 'ACTIVE', '为角色配置菜单权限', NOW(), NOW()),

-- 菜单配置功能按钮
(43, 9, '查看菜单', NULL, 'GET', '/api/menus', NULL, NULL, 1, 'BUTTON', 'menus:view', 'ACTIVE', '查看菜单列表', NOW(), NOW()),
(44, 9, '新增菜单', NULL, 'POST', '/api/menus', NULL, NULL, 2, 'BUTTON', 'menus:add', 'ACTIVE', '新增菜单', NOW(), NOW()),
(45, 9, '编辑菜单', NULL, 'PUT', '/api/menus/{id}', NULL, NULL, 3, 'BUTTON', 'menus:edit', 'ACTIVE', '编辑菜单', NOW(), NOW()),
(46, 9, '删除菜单', NULL, 'DELETE', '/api/menus/{id}', NULL, NULL, 4, 'BUTTON', 'menus:delete', 'ACTIVE', '删除菜单', NOW(), NOW()),

-- 系统设置功能按钮
(47, 10, '查看设置', NULL, 'GET', '/api/settings', NULL, NULL, 1, 'BUTTON', 'settings:view', 'ACTIVE', '查看系统设置', NOW(), NOW()),
(48, 10, '保存设置', NULL, 'PUT', '/api/settings', NULL, NULL, 2, 'BUTTON', 'settings:edit', 'ACTIVE', '保存系统设置', NOW(), NOW());

-- 初始化角色数据
INSERT IGNORE INTO sys_role (id, name, code, description, status, created_at, updated_at) VALUES
(-99999999, '超级管理员', 'SUPER_ADMIN', '拥有所有权限', 'ACTIVE', NOW(), NOW()),
(1, '管理员', 'ADMIN', '系统管理员权限', 'ACTIVE', NOW(), NOW()),
(2, '普通用户', 'USER', '普通用户权限', 'ACTIVE', NOW(), NOW());

-- 为超级管理员角色分配所有菜单权限

-- 为管理员角色分配部分权限
INSERT IGNORE INTO sys_role_menu (role_id, menu_id, created_at) VALUES
(1, 1, NOW()), (1, 2, NOW()), (1, 3, NOW()), (1, 4, NOW()), (1, 5, NOW()),
(1, 6, NOW()), (1, 7, NOW()), (1, 11, NOW()), (1, 12, NOW()), (1, 13, NOW()),
(1, 14, NOW()), (1, 15, NOW()), (1, 16, NOW()), (1, 17, NOW()), (1, 18, NOW()),
(1, 19, NOW()), (1, 20, NOW()), (1, 21, NOW()), (1, 22, NOW()), (1, 23, NOW()),
(1, 24, NOW()), (1, 25, NOW()), (1, 26, NOW()), (1, 27, NOW()), (1, 28, NOW()),
(1, 29, NOW()), (1, 30, NOW()), (1, 31, NOW()), (1, 32, NOW()), (1, 33, NOW()),
(1, 34, NOW()), (1, 35, NOW()), (1, 36, NOW()), (1, 37, NOW()), (1, 47, NOW()),
(1, 48, NOW());

-- 为普通用户角色分配基础权限
INSERT IGNORE INTO sys_role_menu (role_id, menu_id, created_at) VALUES
(2, 1, NOW()), (2, 2, NOW()), (2, 3, NOW()), (2, 11, NOW()), (2, 12, NOW()),
(2, 19, NOW());

CREATE TABLE IF NOT EXISTS log_archive (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '归档ID',
    archive_date DATE NOT NULL COMMENT '归档日期',
    file_path VARCHAR(1024) COMMENT '归档文件路径',
    file_name VARCHAR(256) COMMENT '归档文件名',
    archive_start_time DATETIME COMMENT '归档开始时间',
    archive_end_time DATETIME COMMENT '归档结束时间',
    file_size BIGINT COMMENT '文件大小(字节)',
    record_count INT COMMENT '归档记录数',
    status VARCHAR(16) DEFAULT 'COMPLETED' COMMENT '状态(COMPLETED/FAILED/RUNNING)',
    error_message TEXT COMMENT '错误信息',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_archive_date (archive_date)
);



-- 初始化数据管理相关的系统设置
INSERT IGNORE INTO system_settings (category, setting_key, setting_value, description, created_at, updated_at) VALUES
('data', 'retentionDays', '30', '日志保留天数', NOW(), NOW()),
('data', 'maxStorage', '100', '最大存储空间(GB)', NOW(), NOW()),
('data', 'archiveEnabled', 'true', '启用自动归档', NOW(), NOW()),
('data', 'archiveStrategy', 'daily', '归档策略(daily/weekly/monthly)', NOW(), NOW()),
('data', 'compressStorage', 'true', '压缩存储', NOW(), NOW()),
('data', 'indexStrategy', 'realtime', '索引策略', NOW(), NOW());

-- 为admin用户分配超级管理员角色
INSERT IGNORE INTO sys_user_role (user_id, role_id, created_at) VALUES
(1, -99999999, NOW());