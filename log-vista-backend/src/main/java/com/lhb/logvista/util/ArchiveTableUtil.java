package com.lhb.logvista.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Component
@Slf4j
public class ArchiveTableUtil {

    private final JdbcTemplate jdbcTemplate;

    private static final String CREATE_TABLE_SQL = 
        "CREATE TABLE IF NOT EXISTS %s (" +
        "id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '日志ID'," +
        "trace_id VARCHAR(128) COMMENT '追踪ID'," +
        "span_id VARCHAR(64) COMMENT '跨度ID'," +
        "severity VARCHAR(16) COMMENT '日志级别(DEBUG/INFO/WARN/ERROR)'," +
        "source VARCHAR(128) COMMENT '日志来源'," +
        "service VARCHAR(128) COMMENT '服务名称'," +
        "host VARCHAR(128) COMMENT '主机名'," +
        "message TEXT COMMENT '日志消息内容'," +
        "user_id VARCHAR(64) COMMENT '用户ID'," +
        "duration BIGINT COMMENT '耗时(毫秒)'," +
        "status_code INT COMMENT 'HTTP状态码'," +
        "method VARCHAR(16) COMMENT 'HTTP方法'," +
        "path VARCHAR(512) COMMENT '请求路径'," +
        "user_agent TEXT COMMENT '用户代理'," +
        "ip VARCHAR(64) COMMENT '客户端IP'," +
        "thread_name VARCHAR(256) COMMENT '线程名称'," +
        "class_name VARCHAR(512) COMMENT '类名'," +
        "timestamp VARCHAR(50) COMMENT '日志时间戳'," +
        "created_at TIMESTAMP COMMENT '创建时间'" +
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日志归档表'";

    private static final String INSERT_DATA_SQL = 
        "INSERT INTO %s (trace_id, span_id, severity, source, service, host, message, user_id, " +
        "duration, status_code, method, path, user_agent, ip, thread_name, class_name, timestamp, created_at) " +
        "SELECT trace_id, span_id, severity, source, service, host, message, user_id, " +
        "duration, status_code, method, path, user_agent, ip, thread_name, class_name, timestamp, created_at " +
        "FROM logs WHERE created_at >= ? AND created_at <= ?";

    private static final String DELETE_SOURCE_SQL = 
        "DELETE FROM logs WHERE created_at >= ? AND created_at <= ?";

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    public ArchiveTableUtil(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public String generateTableName(LocalDateTime startTime, LocalDateTime endTime) {
        String startStr = startTime.format(FORMATTER);
        String endStr = endTime.format(FORMATTER);
        return "logs_" + startStr + "_" + endStr;
    }

    public boolean createArchiveTable(String tableName) {
        try {
            String sql = String.format(CREATE_TABLE_SQL, tableName);
            jdbcTemplate.execute(sql);
            log.info("归档表创建成功: {}", tableName);
            return true;
        } catch (Exception e) {
            log.error("归档表创建失败: {}, error: {}", tableName, e.getMessage());
            return false;
        }
    }

    public int backupData(String tableName, LocalDateTime startTime, LocalDateTime endTime) {
        try {
            String sql = String.format(INSERT_DATA_SQL, tableName);
            int count = jdbcTemplate.update(sql, startTime, endTime);
            log.info("数据备份成功: {}, 备份记录数: {}", tableName, count);
            return count;
        } catch (Exception e) {
            log.error("数据备份失败: {}, error: {}", tableName, e.getMessage());
            return 0;
        }
    }

    public int deleteSourceData(LocalDateTime startTime, LocalDateTime endTime) {
        try {
            int count = jdbcTemplate.update(DELETE_SOURCE_SQL, startTime, endTime);
            log.info("源数据删除成功, 删除记录数: {}", count);
            return count;
        } catch (Exception e) {
            log.error("源数据删除失败: {}", e.getMessage());
            return 0;
        }
    }

    public boolean tableExists(String tableName) {
        try {
            String sql = "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = ?";
            Integer count = jdbcTemplate.queryForObject(sql, Integer.class, tableName);
            return count != null && count > 0;
        } catch (Exception e) {
            log.error("检查表是否存在失败: {}", e.getMessage());
            return false;
        }
    }

    public boolean dropArchiveTable(String tableName) {
        try {
            String sql = "DROP TABLE IF EXISTS " + tableName;
            jdbcTemplate.execute(sql);
            log.info("归档表删除成功: {}", tableName);
            return true;
        } catch (Exception e) {
            log.error("归档表删除失败: {}, error: {}", tableName, e.getMessage());
            return false;
        }
    }

    public Long getTableSize(String tableName) {
        try {
            String sql = "SELECT data_length + index_length FROM information_schema.tables WHERE table_schema = 'logvista' AND table_name = ?";
            Long size = jdbcTemplate.queryForObject(sql, Long.class, tableName);
            log.info("归档表大小查询成功: {}, size: {} bytes", tableName, size);
            return size != null ? size : 0L;
        } catch (Exception e) {
            log.error("归档表大小查询失败: {}, error: {}", tableName, e.getMessage());
            return 0L;
        }
    }

    public java.util.List<String> findArchiveTablesByDateRange(LocalDateTime startTime, LocalDateTime endTime) {
        try {
            String sql = "SELECT file_name FROM log_archive WHERE archive_start_time <= ? AND archive_end_time >= ? AND status = 'COMPLETED'";
            return jdbcTemplate.queryForList(sql, String.class, endTime, startTime);
        } catch (Exception e) {
            log.error("查询归档表失败: {}", e.getMessage());
            return new java.util.ArrayList<>();
        }
    }

    public java.util.List<java.util.Map<String, Object>> queryArchivedLogs(
            java.util.List<String> tableNames,
            String severity,
            String service,
            String source,
            String message,
            String traceId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            int offset,
            int limit) {

        if (tableNames == null || tableNames.isEmpty()) {
            return new java.util.ArrayList<>();
        }

        StringBuilder whereClause = new StringBuilder(" WHERE 1=1");
        java.util.List<Object> params = new java.util.ArrayList<>();

        if (severity != null && !severity.isEmpty()) {
            whereClause.append(" AND severity = ?");
            params.add(severity);
        }
        if (service != null && !service.isEmpty()) {
            whereClause.append(" AND service = ?");
            params.add(service);
        }
        if (source != null && !source.isEmpty()) {
            whereClause.append(" AND source = ?");
            params.add(source);
        }
        if (message != null && !message.isEmpty()) {
            whereClause.append(" AND message LIKE ?");
            params.add("%" + message + "%");
        }
        if (traceId != null && !traceId.isEmpty()) {
            whereClause.append(" AND trace_id = ?");
            params.add(traceId);
        }
        if (startTime != null) {
            whereClause.append(" AND created_at >= ?");
            params.add(startTime);
        }
        if (endTime != null) {
            whereClause.append(" AND created_at <= ?");
            params.add(endTime);
        }

        StringBuilder unionSql = new StringBuilder();
        for (int i = 0; i < tableNames.size(); i++) {
            String tableName = tableNames.get(i);
            if (i > 0) {
                unionSql.append(" UNION ALL ");
            }
            unionSql.append("(SELECT id, trace_id, span_id, severity, source, service, host, message, user_id, duration, status_code, method, path, user_agent, ip, thread_name, class_name, timestamp, created_at FROM ").append(tableName).append(whereClause).append(")");
        }

        unionSql.append(" ORDER BY created_at DESC LIMIT ? OFFSET ?");
        params.add(limit);
        params.add(offset);

        try {
            return jdbcTemplate.queryForList(unionSql.toString(), params.toArray());
        } catch (Exception e) {
            log.error("查询归档日志失败: {}", e.getMessage());
            return new java.util.ArrayList<>();
        }
    }

    public Long countArchivedLogs(
            java.util.List<String> tableNames,
            String severity,
            String service,
            String source,
            String message,
            String traceId,
            LocalDateTime startTime,
            LocalDateTime endTime) {

        if (tableNames == null || tableNames.isEmpty()) {
            return 0L;
        }

        StringBuilder whereClause = new StringBuilder(" WHERE 1=1");
        java.util.List<Object> params = new java.util.ArrayList<>();

        if (severity != null && !severity.isEmpty()) {
            whereClause.append(" AND severity = ?");
            params.add(severity);
        }
        if (service != null && !service.isEmpty()) {
            whereClause.append(" AND service = ?");
            params.add(service);
        }
        if (source != null && !source.isEmpty()) {
            whereClause.append(" AND source = ?");
            params.add(source);
        }
        if (message != null && !message.isEmpty()) {
            whereClause.append(" AND message LIKE ?");
            params.add("%" + message + "%");
        }
        if (traceId != null && !traceId.isEmpty()) {
            whereClause.append(" AND trace_id = ?");
            params.add(traceId);
        }
        if (startTime != null) {
            whereClause.append(" AND created_at >= ?");
            params.add(startTime);
        }
        if (endTime != null) {
            whereClause.append(" AND created_at <= ?");
            params.add(endTime);
        }

        StringBuilder unionSql = new StringBuilder("SELECT COUNT(*) FROM (");
        for (int i = 0; i < tableNames.size(); i++) {
            String tableName = tableNames.get(i);
            if (i > 0) {
                unionSql.append(" UNION ALL ");
            }
            unionSql.append("(SELECT id FROM ").append(tableName).append(whereClause).append(")");
        }
        unionSql.append(") AS total_count");

        try {
            Long count = jdbcTemplate.queryForObject(unionSql.toString(), Long.class, params.toArray());
            return count != null ? count : 0L;
        } catch (Exception e) {
            log.error("统计归档日志失败: {}", e.getMessage());
            return 0L;
        }
    }

    public java.util.Map<String, Object> getArchivedLogById(String tableName, Long id) {
        if (tableName == null || tableName.isEmpty() || id == null) {
            return null;
        }

        try {
            String sql = "SELECT * FROM " + tableName + " WHERE id = ?";
            java.util.List<java.util.Map<String, Object>> results = jdbcTemplate.queryForList(sql, id);
            if (results.isEmpty()) {
                return null;
            }
            return results.get(0);
        } catch (Exception e) {
            log.error("查询归档日志详情失败: table={}, id={}, error={}", tableName, id, e.getMessage());
            return null;
        }
    }
}