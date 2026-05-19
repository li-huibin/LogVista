package com.lhb.logvista.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

@Slf4j
@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private DataSource dataSource;

    @Override
    public void run(String... args) throws Exception {
        try (Connection connection = dataSource.getConnection()) {
            addMissingColumns(connection);
            createTables(connection);
            initializeDefaultData(connection);
        } catch (SQLException e) {
            log.error("Failed to initialize database", e);
        }
    }

    private void addMissingColumns(Connection connection) throws SQLException {
        addGroupIdColumn(connection);
    }

    private void addGroupIdColumn(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet columns = metaData.getColumns(null, null, "alert_rules", "group_id")) {
            if (!columns.next()) {
                log.info("Adding group_id column to alert_rules table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute("ALTER TABLE alert_rules ADD COLUMN group_id BIGINT NULL");
                } finally {
                    statement.close();
                }
                log.info("Added group_id column successfully");
            }
        }
    }

    private void createTables(Connection connection) throws SQLException {
        createAlertGroupsTable(connection);
        createAlertGroupEmailsTable(connection);
        createSysMenuTable(connection);
        createSysRoleTable(connection);
        createSysRoleMenuTable(connection);
        createSysUserRoleTable(connection);
    }

    private void createAlertGroupsTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "alert_groups", null)) {
            if (!tables.next()) {
                log.info("Creating alert_groups table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE alert_groups (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "name VARCHAR(128) NOT NULL," +
                        "description TEXT," +
                        "status VARCHAR(16) DEFAULT 'ACTIVE'," +
                        "created_at TIMESTAMP," +
                        "updated_at TIMESTAMP" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created alert_groups table successfully");
            }
        }
    }

    private void createAlertGroupEmailsTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "alert_group_emails", null)) {
            if (!tables.next()) {
                log.info("Creating alert_group_emails table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE alert_group_emails (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "group_id BIGINT NOT NULL," +
                        "email VARCHAR(256) NOT NULL," +
                        "created_at TIMESTAMP" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created alert_group_emails table successfully");
            }
        }
    }

    private void createSysMenuTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "sys_menu", null)) {
            if (!tables.next()) {
                log.info("Creating sys_menu table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE sys_menu (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "parent_id BIGINT DEFAULT 0," +
                        "name VARCHAR(128) NOT NULL," +
                        "path VARCHAR(512)," +
                        "http_method VARCHAR(16)," +
                        "api_path VARCHAR(512)," +
                        "icon VARCHAR(128)," +
                        "component VARCHAR(512)," +
                        "sort_order INT DEFAULT 0," +
                        "type VARCHAR(16) DEFAULT 'MENU'," +
                        "permission VARCHAR(128)," +
                        "status VARCHAR(16) DEFAULT 'ACTIVE'," +
                        "description TEXT," +
                        "created_at TIMESTAMP," +
                        "updated_at TIMESTAMP" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created sys_menu table successfully");
            } else {
                addHttpMethodColumn(connection);
                addApiPathColumn(connection);
            }
        }
    }

    private void addHttpMethodColumn(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet columns = metaData.getColumns(null, null, "sys_menu", "http_method")) {
            if (!columns.next()) {
                log.info("Adding http_method column to sys_menu table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute("ALTER TABLE sys_menu ADD COLUMN http_method VARCHAR(16)");
                } finally {
                    statement.close();
                }
                log.info("Added http_method column successfully");
            }
        }
    }

    private void addApiPathColumn(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet columns = metaData.getColumns(null, null, "sys_menu", "api_path")) {
            if (!columns.next()) {
                log.info("Adding api_path column to sys_menu table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute("ALTER TABLE sys_menu ADD COLUMN api_path VARCHAR(512)");
                } finally {
                    statement.close();
                }
                log.info("Added api_path column successfully");
            }
        }
    }

    private void createSysRoleTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "sys_role", null)) {
            if (!tables.next()) {
                log.info("Creating sys_role table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE sys_role (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "name VARCHAR(128) NOT NULL," +
                        "code VARCHAR(64) NOT NULL UNIQUE," +
                        "description TEXT," +
                        "status VARCHAR(16) DEFAULT 'ACTIVE'," +
                        "created_at TIMESTAMP," +
                        "updated_at TIMESTAMP" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created sys_role table successfully");
            }
        }
    }

    private void createSysRoleMenuTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "sys_role_menu", null)) {
            if (!tables.next()) {
                log.info("Creating sys_role_menu table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE sys_role_menu (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "role_id BIGINT NOT NULL," +
                        "menu_id BIGINT NOT NULL," +
                        "created_at TIMESTAMP," +
                        "UNIQUE KEY uk_role_menu (role_id, menu_id)" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created sys_role_menu table successfully");
            }
        }
    }

    private void createSysUserRoleTable(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(null, null, "sys_user_role", null)) {
            if (!tables.next()) {
                log.info("Creating sys_user_role table");
                Statement statement = connection.createStatement();
                try {
                    statement.execute(
                        "CREATE TABLE sys_user_role (" +
                        "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                        "user_id BIGINT NOT NULL," +
                        "role_id BIGINT NOT NULL," +
                        "created_at TIMESTAMP," +
                        "UNIQUE KEY uk_user_role (user_id, role_id)" +
                        ")"
                    );
                } finally {
                    statement.close();
                }
                log.info("Created sys_user_role table successfully");
            }
        }
    }

    private void initializeDefaultData(Connection connection) throws SQLException {
        initializeSysMenuData(connection);
        initializeSysRoleData(connection);
        initializeSysRoleMenuData(connection);
        initializeSysUserRoleData(connection);
    }

    private void initializeSysMenuData(Connection connection) throws SQLException {
        Statement statement = connection.createStatement();
        try {
            ResultSet rs = statement.executeQuery("SELECT COUNT(*) FROM sys_menu");
            if (rs.next() && rs.getInt(1) == 0) {
                log.info("Initializing sys_menu data");
                String[] sqls = {
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (1, 0, '仪表盘', '/dashboard', NULL, NULL, 'DashboardOutlined', 'Dashboard', 1, 'MENU', 'dashboard:view', 'ACTIVE', '系统仪表盘', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (2, 0, '日志列表', '/logs', NULL, NULL, 'FileTextOutlined', 'LogList', 2, 'MENU', 'logs:view', 'ACTIVE', '日志查询页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (3, 0, '统计分析', '/statistics', NULL, NULL, 'BarChartOutlined', 'Statistics', 3, 'MENU', 'statistics:view', 'ACTIVE', '统计分析页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (4, 0, '告警管理', '/alerts', NULL, NULL, 'AlertOutlined', 'Alerts', 4, 'MENU', 'alerts:view', 'ACTIVE', '告警管理页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (5, 0, '告警组', '/alert-groups', NULL, NULL, 'GroupOutlined', 'AlertGroups', 5, 'MENU', 'alertGroups:view', 'ACTIVE', '告警组管理', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (6, 0, '日志源', '/sources', NULL, NULL, 'DatabaseOutlined', 'LogSources', 6, 'MENU', 'sources:view', 'ACTIVE', '日志源管理', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (7, 0, '用户管理', '/users', NULL, NULL, 'TeamOutlined', 'UserManagement', 7, 'MENU', 'users:view', 'ACTIVE', '用户管理页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (8, 0, '角色管理', '/roles', NULL, NULL, 'KeyOutlined', 'Roles', 8, 'MENU', 'roles:view', 'ACTIVE', '角色管理页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (9, 0, '菜单配置', '/menus', NULL, NULL, 'MenuOutlined', 'Menus', 9, 'MENU', 'menus:view', 'ACTIVE', '菜单配置页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (10, 0, '系统设置', '/settings', NULL, NULL, 'SettingOutlined', 'Settings', 10, 'MENU', 'settings:view', 'ACTIVE', '系统设置页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (49, 0, '日志归档', '/archive', NULL, NULL, 'FileZipOutlined', 'Archive', 11, 'MENU', 'archive:view', 'ACTIVE', '日志归档页面', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (11, 2, '查询日志', NULL, 'GET', '/api/logs', NULL, NULL, 1, 'BUTTON', 'logs:search', 'ACTIVE', '查询日志', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (12, 2, '查看详情', NULL, 'GET', '/api/logs/{id}', NULL, NULL, 2, 'BUTTON', 'logs:detail', 'ACTIVE', '查看日志详情', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (13, 2, '删除日志', NULL, 'DELETE', '/api/logs/{id}', NULL, NULL, 3, 'BUTTON', 'logs:delete', 'ACTIVE', '删除日志', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (14, 4, '查看告警规则', NULL, 'GET', '/api/alerts/rules', NULL, NULL, 1, 'BUTTON', 'alertRules:view', 'ACTIVE', '查看告警规则', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (15, 4, '新增告警规则', NULL, 'POST', '/api/alerts/rules', NULL, NULL, 2, 'BUTTON', 'alertRules:add', 'ACTIVE', '新增告警规则', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (16, 4, '编辑告警规则', NULL, 'PUT', '/api/alerts/rules/{id}', NULL, NULL, 3, 'BUTTON', 'alertRules:edit', 'ACTIVE', '编辑告警规则', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (17, 4, '删除告警规则', NULL, 'DELETE', '/api/alerts/rules/{id}', NULL, NULL, 4, 'BUTTON', 'alertRules:delete', 'ACTIVE', '删除告警规则', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (18, 4, '启用/禁用规则', NULL, 'PATCH', '/api/alerts/rules/{id}/toggle', NULL, NULL, 5, 'BUTTON', 'alertRules:toggle', 'ACTIVE', '启用或禁用告警规则', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (19, 4, '查看告警历史', NULL, 'GET', '/api/alerts/history', NULL, NULL, 6, 'BUTTON', 'alertHistory:view', 'ACTIVE', '查看告警历史', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (20, 4, '解决告警', NULL, 'PATCH', '/api/alerts/history/{id}/resolve', NULL, NULL, 7, 'BUTTON', 'alertHistory:resolve', 'ACTIVE', '解决告警', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (21, 4, '批量解决告警', NULL, 'PATCH', '/api/alerts/history/batch/resolve', NULL, NULL, 8, 'BUTTON', 'alertHistory:resolveBatch', 'ACTIVE', '批量解决告警', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (22, 5, '查看告警组', NULL, 'GET', '/api/alert-groups', NULL, NULL, 1, 'BUTTON', 'alertGroups:view', 'ACTIVE', '查看告警组', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (23, 5, '新增告警组', NULL, 'POST', '/api/alert-groups', NULL, NULL, 2, 'BUTTON', 'alertGroups:add', 'ACTIVE', '新增告警组', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (24, 5, '编辑告警组', NULL, 'PUT', '/api/alert-groups/{id}', NULL, NULL, 3, 'BUTTON', 'alertGroups:edit', 'ACTIVE', '编辑告警组', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (25, 5, '删除告警组', NULL, 'DELETE', '/api/alert-groups/{id}', NULL, NULL, 4, 'BUTTON', 'alertGroups:delete', 'ACTIVE', '删除告警组', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (26, 5, '配置邮件', NULL, 'POST', '/api/alert-groups/{id}/emails', NULL, NULL, 5, 'BUTTON', 'alertGroups:email', 'ACTIVE', '配置告警组邮件', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (27, 6, '查看日志源', NULL, 'GET', '/api/sources', NULL, NULL, 1, 'BUTTON', 'sources:view', 'ACTIVE', '查看日志源', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (28, 6, '新增日志源', NULL, 'POST', '/api/sources', NULL, NULL, 2, 'BUTTON', 'sources:add', 'ACTIVE', '新增日志源', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (29, 6, '编辑日志源', NULL, 'PUT', '/api/sources/{id}', NULL, NULL, 3, 'BUTTON', 'sources:edit', 'ACTIVE', '编辑日志源', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (30, 6, '删除日志源', NULL, 'DELETE', '/api/sources/{id}', NULL, NULL, 4, 'BUTTON', 'sources:delete', 'ACTIVE', '删除日志源', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (31, 6, '启用/禁用日志源', NULL, 'PATCH', '/api/sources/{id}/status', NULL, NULL, 5, 'BUTTON', 'sources:toggle', 'ACTIVE', '启用或禁用日志源', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (32, 7, '查看用户', NULL, 'GET', '/api/users', NULL, NULL, 1, 'BUTTON', 'users:view', 'ACTIVE', '查看用户列表', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (33, 7, '新增用户', NULL, 'POST', '/api/users', NULL, NULL, 2, 'BUTTON', 'users:add', 'ACTIVE', '新增用户', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (34, 7, '编辑用户', NULL, 'PUT', '/api/users/{id}', NULL, NULL, 3, 'BUTTON', 'users:edit', 'ACTIVE', '编辑用户', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (35, 7, '删除用户', NULL, 'DELETE', '/api/users/{id}', NULL, NULL, 4, 'BUTTON', 'users:delete', 'ACTIVE', '删除用户', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (36, 7, '启用/禁用用户', NULL, 'PATCH', '/api/users/{id}/status', NULL, NULL, 5, 'BUTTON', 'users:toggle', 'ACTIVE', '启用或禁用用户', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (37, 7, '分配角色', NULL, 'POST', '/api/users/{id}/roles', NULL, NULL, 6, 'BUTTON', 'users:assignRole', 'ACTIVE', '为用户分配角色', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (38, 8, '查看角色', NULL, 'GET', '/api/roles', NULL, NULL, 1, 'BUTTON', 'roles:view', 'ACTIVE', '查看角色列表', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (39, 8, '新增角色', NULL, 'POST', '/api/roles', NULL, NULL, 2, 'BUTTON', 'roles:add', 'ACTIVE', '新增角色', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (40, 8, '编辑角色', NULL, 'PUT', '/api/roles/{id}', NULL, NULL, 3, 'BUTTON', 'roles:edit', 'ACTIVE', '编辑角色', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (41, 8, '删除角色', NULL, 'DELETE', '/api/roles/{id}', NULL, NULL, 4, 'BUTTON', 'roles:delete', 'ACTIVE', '删除角色', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (42, 8, '配置菜单权限', NULL, 'POST', '/api/roles/{id}/menus', NULL, NULL, 5, 'BUTTON', 'roles:assignMenu', 'ACTIVE', '为角色配置菜单权限', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (43, 9, '查看菜单', NULL, 'GET', '/api/menus', NULL, NULL, 1, 'BUTTON', 'menus:view', 'ACTIVE', '查看菜单列表', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (44, 9, '新增菜单', NULL, 'POST', '/api/menus', NULL, NULL, 2, 'BUTTON', 'menus:add', 'ACTIVE', '新增菜单', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (45, 9, '编辑菜单', NULL, 'PUT', '/api/menus/{id}', NULL, NULL, 3, 'BUTTON', 'menus:edit', 'ACTIVE', '编辑菜单', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (46, 9, '删除菜单', NULL, 'DELETE', '/api/menus/{id}', NULL, NULL, 4, 'BUTTON', 'menus:delete', 'ACTIVE', '删除菜单', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (47, 10, '查看设置', NULL, 'GET', '/api/settings', NULL, NULL, 1, 'BUTTON', 'settings:view', 'ACTIVE', '查看系统设置', NOW(), NOW())",
                    "INSERT INTO sys_menu (id, parent_id, name, path, http_method, api_path, icon, component, sort_order, type, permission, status, description, created_at, updated_at) VALUES (48, 10, '保存设置', NULL, 'PUT', '/api/settings', NULL, NULL, 2, 'BUTTON', 'settings:edit', 'ACTIVE', '保存系统设置', NOW(), NOW())"
                };
                for (String sql : sqls) {
                    statement.execute(sql);
                }
                log.info("Initialized sys_menu data successfully");
            }
        } catch (Exception e) {
            log.warn("Failed to initialize sys_menu data, might already be initialized", e);
        }
    }

    private void initializeSysRoleData(Connection connection) throws SQLException {
        Statement statement = connection.createStatement();
        try {
            ResultSet rs = statement.executeQuery("SELECT COUNT(*) FROM sys_role");
            if (rs.next() && rs.getInt(1) == 0) {
                log.info("Initializing sys_role data");
                String[] sqls = {
                    "INSERT INTO sys_role (id, name, code, description, status, created_at, updated_at) VALUES (1, '超级管理员', 'SUPER_ADMIN', '拥有所有权限', 'ACTIVE', NOW(), NOW())",
                    "INSERT INTO sys_role (id, name, code, description, status, created_at, updated_at) VALUES (2, '管理员', 'ADMIN', '系统管理员权限', 'ACTIVE', NOW(), NOW())",
                    "INSERT INTO sys_role (id, name, code, description, status, created_at, updated_at) VALUES (3, '普通用户', 'USER', '普通用户权限', 'ACTIVE', NOW(), NOW())"
                };
                for (String sql : sqls) {
                    statement.execute(sql);
                }
                log.info("Initialized sys_role data successfully");
            }
        } catch (Exception e) {
            log.warn("Failed to initialize sys_role data, might already be initialized", e);
        }
    }

    private void initializeSysRoleMenuData(Connection connection) throws SQLException {
        Statement statement = connection.createStatement();
        try {
            ResultSet rs = statement.executeQuery("SELECT COUNT(*) FROM sys_role_menu WHERE role_id = 1");
            if (rs.next() && rs.getInt(1) == 0) {
                log.info("Initializing sys_role_menu data");
                StringBuilder superAdminSql = new StringBuilder("INSERT INTO sys_role_menu (role_id, menu_id, created_at) VALUES ");
                for (int i = 1; i <= 49; i++) {
                    if (i > 1) superAdminSql.append(",");
                    superAdminSql.append("(1, ").append(i).append(", NOW())");
                }
                statement.execute(superAdminSql.toString());
                
                String adminSql = "INSERT INTO sys_role_menu (role_id, menu_id, created_at) VALUES (2, 1, NOW()), (2, 2, NOW()), (2, 3, NOW()), (2, 4, NOW()), (2, 5, NOW()), (2, 6, NOW()), (2, 7, NOW()), (2, 10, NOW()), (2, 49, NOW()), (2, 11, NOW()), (2, 12, NOW()), (2, 13, NOW()), (2, 14, NOW()), (2, 15, NOW()), (2, 16, NOW()), (2, 17, NOW()), (2, 18, NOW()), (2, 19, NOW()), (2, 20, NOW()), (2, 21, NOW()), (2, 22, NOW()), (2, 23, NOW()), (2, 24, NOW()), (2, 25, NOW()), (2, 26, NOW()), (2, 27, NOW()), (2, 28, NOW()), (2, 29, NOW()), (2, 30, NOW()), (2, 31, NOW()), (2, 32, NOW()), (2, 33, NOW()), (2, 34, NOW()), (2, 35, NOW()), (2, 36, NOW()), (2, 37, NOW()), (2, 47, NOW()), (2, 48, NOW())";
                statement.execute(adminSql);
                
                String userSql = "INSERT INTO sys_role_menu (role_id, menu_id, created_at) VALUES (3, 1, NOW()), (3, 2, NOW()), (3, 3, NOW()), (3, 11, NOW()), (3, 12, NOW()), (3, 19, NOW())";
                statement.execute(userSql);
                
                log.info("Initialized sys_role_menu data successfully");
            }
        } catch (Exception e) {
            log.warn("Failed to initialize sys_role_menu data, might already be initialized", e);
        }
    }

    private void initializeSysUserRoleData(Connection connection) throws SQLException {
        Statement statement = connection.createStatement();
        try {
            ResultSet rs = statement.executeQuery("SELECT COUNT(*) FROM sys_user_role WHERE user_id = 1");
            if (rs.next() && rs.getInt(1) == 0) {
                log.info("Initializing sys_user_role data");
                statement.execute("INSERT INTO sys_user_role (user_id, role_id, created_at) VALUES (1, 1, NOW())");
                log.info("Initialized sys_user_role data successfully");
            }
        } catch (Exception e) {
            log.warn("Failed to initialize sys_user_role data, might already be initialized", e);
        }
    }
}