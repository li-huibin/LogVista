package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.dto.ArchivedLogQueryRequest;
import com.lhb.logvista.entity.LogArchive;
import com.lhb.logvista.service.LogArchiveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/archive")
@RequiredArgsConstructor
@Tag(name = "日志归档管理", description = "日志归档相关接口")
public class LogArchiveController {

    private final LogArchiveService logArchiveService;

    @GetMapping
    @Operation(summary = "获取归档列表", description = "获取所有归档记录")
    public ResponseEntity<ApiResponse<List<LogArchive>>> getArchiveList(
            @Parameter(description = "开始日期") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        List<LogArchive> archives;
        if (startDate != null && endDate != null) {
            archives = logArchiveService.getArchivesByDateRange(startDate, endDate);
        } else {
            archives = logArchiveService.getAllArchives();
        }
        
        return ResponseEntity.ok(ApiResponse.success(archives));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取归档详情", description = "根据ID获取归档记录详情")
    public ResponseEntity<ApiResponse<LogArchive>> getArchiveById(
            @Parameter(description = "归档ID") @PathVariable Long id) {
        LogArchive archive = logArchiveService.getArchiveById(id);
        return ResponseEntity.ok(ApiResponse.success(archive));
    }

    @PostMapping
    @Operation(summary = "创建归档", description = "手动创建指定日期范围的归档")
    public ResponseEntity<ApiResponse<String>> createArchive(
            @Parameter(description = "归档开始日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "归档结束日期") @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        logArchiveService.createArchive(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("归档创建成功"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除归档", description = "删除指定的归档记录及归档表")
    public ResponseEntity<ApiResponse<String>> deleteArchive(
            @Parameter(description = "归档ID") @PathVariable Long id) {
        logArchiveService.deleteArchive(id);
        return ResponseEntity.ok(ApiResponse.success("归档删除成功"));
    }

    @GetMapping("/storage")
    @Operation(summary = "获取存储使用情况", description = "获取日志存储占用空间信息")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStorageUsage() {
        Map<String, Object> usage = logArchiveService.getStorageUsage();
        return ResponseEntity.ok(ApiResponse.success(usage));
    }

    @PostMapping("/query")
    @Operation(summary = "查询归档日志", description = "根据条件查询归档日志，支持按归档文件名或时间范围查询")
    public ResponseEntity<ApiResponse<Map<String, Object>>> queryArchivedLogs(
            @Parameter(description = "查询请求") @RequestBody ArchivedLogQueryRequest request) {

        int page = request.getPage() != null ? request.getPage() : 0;
        int size = request.getSize() != null ? request.getSize() : 20;

        Map<String, Object> result = logArchiveService.queryArchivedLogs(
                request.getFileName(),
                request.getSeverity(),
                request.getService(),
                request.getSource(),
                request.getMessage(),
                request.getTraceId(),
                request.getStartTime(),
                request.getEndTime(),
                page,
                size);

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/logs/{logId}")
    @Operation(summary = "获取归档日志详情", description = "根据归档文件名和日志ID获取归档日志详情")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getArchivedLogDetail(
            @Parameter(description = "归档文件名") @RequestParam String fileName,
            @Parameter(description = "日志ID") @PathVariable Long logId) {

        Map<String, Object> logDetail = logArchiveService.getArchivedLogDetail(fileName, logId);
        return ResponseEntity.ok(ApiResponse.success(logDetail));
    }
}