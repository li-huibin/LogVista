package com.lhb.logvista.service;

import com.lhb.logvista.entity.LogArchive;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.LogArchiveMapper;
import com.lhb.logvista.mapper.LogMapper;
import com.lhb.logvista.mapper.SystemSettingMapper;
import com.lhb.logvista.util.ArchiveTableUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogArchiveService {

    private final LogArchiveMapper logArchiveMapper;
    private final LogMapper logMapper;
    private final SystemSettingMapper systemSettingMapper;
    private final ArchiveTableUtil archiveTableUtil;

    private static final String ARCHIVE_DIR = "./archives";

    public List<LogArchive> getAllArchives() {
        return logArchiveMapper.selectAll();
    }

    public List<LogArchive> getArchivesByDateRange(LocalDate startDate, LocalDate endDate) {
        return logArchiveMapper.selectByDateRange(startDate, endDate);
    }

    public LogArchive getArchiveById(Long id) {
        LogArchive archive = logArchiveMapper.selectById(id);
        if (archive == null) {
            throw new BusinessException(404, "归档记录不存在");
        }
        return archive;
    }

    @Transactional
    public void createArchive(LocalDate startDate, LocalDate endDate) {
        if (startDate.isAfter(endDate)) {
            throw new BusinessException(400, "开始日期不能晚于结束日期");
        }

        LocalDateTime startDateTime = LocalDateTime.of(startDate, LocalTime.MIN);
        LocalDateTime endDateTime = LocalDateTime.of(endDate, LocalTime.MAX);

        String archiveTableName = archiveTableUtil.generateTableName(startDateTime, endDateTime);
        
        if (archiveTableUtil.tableExists(archiveTableName)) {
            throw new BusinessException(400, "该日期范围的归档已存在");
        }

        Integer recordCount = logArchiveMapper.getRecordCountByDateRange(startDateTime, endDateTime);
        if (recordCount == 0) {
            throw new BusinessException(400, "该日期范围没有可归档的日志");
        }

        try {
            boolean tableCreated = archiveTableUtil.createArchiveTable(archiveTableName);
            if (!tableCreated) {
                throw new BusinessException(500, "归档表创建失败");
            }

            int backupCount = archiveTableUtil.backupData(archiveTableName, startDateTime, endDateTime);
            if (backupCount == 0) {
                throw new BusinessException(400, "没有需要归档的数据");
            }

            Long tableSize = archiveTableUtil.getTableSize(archiveTableName);

            String compressStorage = systemSettingMapper.getSettingValue("data", "compressStorage");
            if ("true".equalsIgnoreCase(compressStorage)) {
                archiveTableUtil.deleteSourceData(startDateTime, endDateTime);
                log.info("已删除源表中已归档的数据");
            }

            LogArchive archive = LogArchive.builder()
                    .archiveDate(startDate)
                    .filePath(archiveTableName)
                    .fileName(archiveTableName)
                    .archiveStartTime(startDateTime)
                    .archiveEndTime(endDateTime)
                    .fileSize(tableSize)
                    .recordCount(backupCount)
                    .status("COMPLETED")
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            logArchiveMapper.insert(archive);

            log.info("日志归档完成: startDate={}, endDate={}, recordCount={}, tableName={}", startDate, endDate, backupCount, archiveTableName);

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("日志归档失败: startDate={}, endDate={}, error={}", startDate, endDate, e.getMessage());
            throw new BusinessException(500, "归档失败: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteArchive(Long id) {
        LogArchive archive = logArchiveMapper.selectById(id);
        if (archive == null) {
            throw new BusinessException(404, "归档记录不存在");
        }

        if (archive.getFilePath() != null && !archive.getFilePath().isEmpty()) {
            String tableName = archive.getFilePath();
            if (archiveTableUtil.tableExists(tableName)) {
                archiveTableUtil.dropArchiveTable(tableName);
                log.info("归档表删除成功: {}", tableName);
            }
        }

        logArchiveMapper.deleteById(id);
        log.info("归档记录删除成功: id={}", id);
    }

    public Map<String, Object> getStorageUsage() {
        Long archiveSize = logArchiveMapper.getTotalArchiveSize();
        Integer archiveCount = logArchiveMapper.getTotalArchiveCount();
        
        String retentionDaysStr = systemSettingMapper.getSettingValue("data", "retentionDays");
        String maxStorageStr = systemSettingMapper.getSettingValue("data", "maxStorage");
        
        int retentionDays = retentionDaysStr != null ? Integer.parseInt(retentionDaysStr) : 30;
        long maxStorageGB = maxStorageStr != null ? Long.parseLong(maxStorageStr) : 100;
        
        long archiveSizeGB = archiveSize / (1024 * 1024 * 1024);
        long usedPercent = maxStorageGB > 0 ? (archiveSizeGB * 100) / maxStorageGB : 0;

        Map<String, Object> result = new HashMap<>();
        result.put("totalArchiveSize", archiveSize);
        result.put("totalArchiveSizeGB", archiveSizeGB);
        result.put("totalArchiveCount", archiveCount);
        result.put("retentionDays", retentionDays);
        result.put("maxStorageGB", maxStorageGB);
        result.put("usedPercent", usedPercent);
        return result;
    }

    public Map<String, Object> queryArchivedLogs(
            String fileName,
            String severity,
            String service,
            String source,
            String message,
            String traceId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            int page,
            int size) {

        List<String> tableNames;

        if (fileName != null && !fileName.isEmpty()) {
            LogArchive archive = logArchiveMapper.selectByFileName(fileName);
            if (archive == null) {
                throw new BusinessException(404, "未找到指定的归档文件");
            }
            tableNames = Arrays.asList(archive.getFilePath());
        } else {
            if (startTime == null || endTime == null) {
                throw new BusinessException(400, "请指定归档文件名或时间范围");
            }
            List<LogArchive> archives = logArchiveMapper.selectByDateRange(startTime.toLocalDate(), endTime.toLocalDate());
            if (archives.isEmpty()) {
                Map<String, Object> emptyResult = new HashMap<>();
                emptyResult.put("content", new ArrayList<>());
                emptyResult.put("totalElements", 0L);
                emptyResult.put("totalPages", 0);
                emptyResult.put("currentPage", page);
                emptyResult.put("pageSize", size);
                return emptyResult;
            }
            tableNames = archives.stream()
                    .map(LogArchive::getFilePath)
                    .filter(path -> path != null && !path.isEmpty())
                    .collect(Collectors.toList());
        }

        if (tableNames.isEmpty()) {
            throw new BusinessException(404, "未找到可查询的归档表");
        }

        int offset = page * size;
        List<Map<String, Object>> logs = archiveTableUtil.queryArchivedLogs(
                tableNames, severity, service, source, message, traceId, startTime, endTime, offset, size);

        Long totalElements = archiveTableUtil.countArchivedLogs(
                tableNames, severity, service, source, message, traceId, startTime, endTime);

        int totalPages = (int) Math.ceil((double) totalElements / size);

        Map<String, Object> result = new HashMap<>();
        result.put("content", logs);
        result.put("totalElements", totalElements);
        result.put("totalPages", totalPages);
        result.put("currentPage", page);
        result.put("pageSize", size);

        return result;
    }

    public Map<String, Object> getArchivedLogDetail(String fileName, Long logId) {
        if (fileName == null || fileName.isEmpty()) {
            throw new BusinessException(400, "请指定归档文件名");
        }
        if (logId == null) {
            throw new BusinessException(400, "请指定日志ID");
        }

        LogArchive archive = logArchiveMapper.selectByFileName(fileName);
        if (archive == null) {
            throw new BusinessException(404, "未找到指定的归档文件");
        }

        String tableName = archive.getFilePath();
        if (tableName == null || tableName.isEmpty()) {
            throw new BusinessException(404, "归档文件表名无效");
        }

        Map<String, Object> logDetail = archiveTableUtil.getArchivedLogById(tableName, logId);
        if (logDetail == null) {
            throw new BusinessException(404, "未找到指定的归档日志");
        }

        return logDetail;
    }

    private String generateArchiveFile(LocalDate archiveDate, Long archiveId) throws IOException {
        File dir = new File(ARCHIVE_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        String fileName = String.format("logs_%s_%d.zip", archiveDate.toString().replace("-", ""), archiveId);
        String filePath = ARCHIVE_DIR + "/" + fileName;

        try (ZipOutputStream zos = new ZipOutputStream(new FileOutputStream(filePath))) {
            ZipEntry entry = new ZipEntry("archive_info.txt");
            zos.putNextEntry(entry);
            String info = String.format("Archive Date: %s\nArchive ID: %d\nCreated: %s",
                    archiveDate, archiveId, LocalDateTime.now());
            zos.write(info.getBytes());
            zos.closeEntry();
        }

        return filePath;
    }

    @Transactional
    public void performAutoArchive() {
        String archiveEnabled = systemSettingMapper.getSettingValue("data", "archiveEnabled");
        if (!"true".equalsIgnoreCase(archiveEnabled)) {
            log.info("自动归档功能未启用，跳过自动归档");
            return;
        }

        String strategy = systemSettingMapper.getSettingValue("data", "archiveStrategy");
        if (strategy == null || strategy.isEmpty()) {
            strategy = "daily";
        }

        String retentionDaysStr = systemSettingMapper.getSettingValue("data", "retentionDays");
        int retentionDays = retentionDaysStr != null ? Integer.parseInt(retentionDaysStr) : 30;

        LocalDate today = LocalDate.now();
        LocalDateTime endTime = LocalDateTime.of(today, LocalTime.MIN);
        
        LocalDateTime startTime = null;

        switch (strategy.toLowerCase()) {
            case "daily":
                startTime = LocalDateTime.of(today.minusDays(1), LocalTime.MIN);
                break;
            case "weekly":
                startTime = LocalDateTime.of(today.minusWeeks(1), LocalTime.MIN);
                break;
            case "monthly":
                startTime = LocalDateTime.of(today.minusMonths(1), LocalTime.MIN);
                break;
            default:
                startTime = LocalDateTime.of(today.minusDays(1), LocalTime.MIN);
        }

        String archiveTableName = archiveTableUtil.generateTableName(startTime, endTime);
        
        if (archiveTableUtil.tableExists(archiveTableName)) {
            log.info("归档表已存在: {}", archiveTableName);
            return;
        }

        log.info("开始自动归档, 策略: {}, 时间范围: {} - {}", strategy, startTime, endTime);

        try {
            boolean tableCreated = archiveTableUtil.createArchiveTable(archiveTableName);
            if (!tableCreated) {
                log.error("归档表创建失败: {}", archiveTableName);
                return;
            }

            int backupCount = archiveTableUtil.backupData(archiveTableName, startTime, endTime);
            if (backupCount == 0) {
                log.info("没有需要归档的数据");
                return;
            }

            Long tableSize = archiveTableUtil.getTableSize(archiveTableName);

            String compressStorage = systemSettingMapper.getSettingValue("data", "compressStorage");
            if ("true".equalsIgnoreCase(compressStorage)) {
                archiveTableUtil.deleteSourceData(startTime, endTime);
                log.info("已删除源表中已归档的数据");
            }

            LocalDate archiveDate = startTime.toLocalDate();
            LogArchive archive = LogArchive.builder()
                    .archiveDate(archiveDate)
                    .filePath(archiveTableName)
                    .fileName(archiveTableName)
                    .archiveStartTime(startTime)
                    .archiveEndTime(endTime)
                    .fileSize(tableSize)
                    .recordCount(backupCount)
                    .status("COMPLETED")
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            logArchiveMapper.insert(archive);

            log.info("自动归档完成, 归档表: {}, 备份记录数: {}", archiveTableName, backupCount);

        } catch (Exception e) {
            log.error("自动归档失败: {}", e.getMessage());
            throw new BusinessException(500, "自动归档失败: " + e.getMessage());
        }

        String clearOldArchives = systemSettingMapper.getSettingValue("data", "clearOldArchives");
        if ("true".equalsIgnoreCase(clearOldArchives)) {
            LocalDate deleteBeforeDate = today.minusDays(retentionDays);
            logArchiveMapper.deleteByDateBefore(deleteBeforeDate);
            log.info("自动清理 {} 天前的归档记录", retentionDays);
        }
    }
}