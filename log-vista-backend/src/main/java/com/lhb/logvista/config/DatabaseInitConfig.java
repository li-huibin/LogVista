package com.lhb.logvista.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class DatabaseInitConfig implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseInitConfig(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        addMissingColumns("log_archive", "file_name", "VARCHAR(256)", "归档文件名");
        addMissingColumns("log_archive", "archive_start_time", "DATETIME", "归档开始时间");
        addMissingColumns("log_archive", "archive_end_time", "DATETIME", "归档结束时间");
        dropColumnIfExists("log_archive", "time_range");
    }

    private void addMissingColumns(String tableName, String columnName, String columnType, String comment) {
        try {
            String sql = "ALTER TABLE " + tableName + " ADD COLUMN " + columnName + " " + columnType + " COMMENT '" + comment + "'";
            jdbcTemplate.execute(sql);
            log.info("Added missing column: {}.{}", tableName, columnName);
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("Duplicate column name")) {
                log.info("Column {}.{} already exists, skipping", tableName, columnName);
            } else {
                log.warn("Failed to add column {}.{}: {}", tableName, columnName, e.getMessage());
            }
        }
    }

    private void dropColumnIfExists(String tableName, String columnName) {
        try {
            String sql = "ALTER TABLE " + tableName + " DROP COLUMN " + columnName;
            jdbcTemplate.execute(sql);
            log.info("Dropped column: {}.{}", tableName, columnName);
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("Unknown column")) {
                log.info("Column {}.{} does not exist, skipping", tableName, columnName);
            } else {
                log.warn("Failed to drop column {}.{}: {}", tableName, columnName, e.getMessage());
            }
        }
    }
}