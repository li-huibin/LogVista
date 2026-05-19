package com.lhb.logvista.controller;

import com.lhb.logvista.dto.*;
import com.lhb.logvista.dto.*;
import com.lhb.logvista.entity.Log;
import com.lhb.logvista.service.LogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;

@Tag(name = "日志管理", description = "日志查询、创建、删除等接口")
@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {
    private final LogService logService;

    @Operation(summary = "查询日志列表", description = "根据条件分页查询日志记录，支持按搜索关键词、日志级别、服务和时间范围筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Log>>> queryLogs(
            @Parameter(description = "搜索关键词")
            @RequestParam(required = false) String search,
            @Parameter(description = "日志级别：DEBUG/INFO/WARN/ERROR/FATAL")
            @RequestParam(required = false) String severity,
            @Parameter(description = "服务")
            @RequestParam(required = false) String service,
            @Parameter(description = "开始时间，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") Date startTime,
            @Parameter(description = "结束时间，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") Date endTime,
            @Parameter(description = "页码（从0开始），默认：0")
            @RequestParam(defaultValue = "0") Integer page,
            @Parameter(description = "每页大小，默认：20")
            @RequestParam(defaultValue = "20") Integer size) {

        LogQueryRequest request = LogQueryRequest.builder()
                .search(search)
                .severity(severity)
                .service(service)
                .startTime(startTime)
                .endTime(endTime)
                .page(page)
                .size(size)
                .build();

        PageResponse<Log> response = logService.queryLogs(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取日志详情", description = "根据日志ID获取单条日志的详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LogDetailResponse>> getLogById(
            @Parameter(description = "日志ID", required = true, example = "1")
            @PathVariable Long id) {
        LogDetailResponse response = logService.getLogById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "根据traceId查询日志", description = "根据链路追踪ID查询同一请求链路上的所有日志")
    @GetMapping("/trace/{traceId}")
    public ResponseEntity<ApiResponse<List<Log>>> getLogsByTraceId(
            @Parameter(description = "链路追踪ID", required = true, example = "trace-abc123")
            @PathVariable String traceId) {
        List<Log> logs = logService.getLogsByTraceId(traceId);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }

    @Operation(summary = "创建单条日志", description = "创建一条新的日志记录")
    @PostMapping
    public ResponseEntity<ApiResponse<String>> createLog(
            @Parameter(description = "日志数据", required = true)
            @RequestBody Log log) {
        logService.saveLog(log);
        return ResponseEntity.ok(ApiResponse.success("日志创建成功"));
    }

    @Operation(summary = "批量创建日志", description = "一次创建多条日志记录，支持事务处理，单次最多1000条")
    @PostMapping("/batch")
    public ResponseEntity<ApiResponse<BatchCreateResponse>> batchCreateLogs(
            @Parameter(description = "批量创建日志请求", required = true)
            @RequestBody LogBatchRequest request) {
        List<Log> logs = request.getLogs();

        if (logs == null || logs.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "日志列表不能为空"));
        }

        if (logs.size() > 1000) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "单次批量插入不能超过1000条记录"));
        }

        logService.batchSaveLogs(logs);
        return ResponseEntity.ok(ApiResponse.success(new BatchCreateResponse(logs.size(), "批量创建成功")));
    }

    @Operation(summary = "删除日志", description = "根据日志ID删除单条日志记录")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteLog(
            @Parameter(description = "日志ID", required = true, example = "1")
            @PathVariable Long id) {
        logService.deleteLog(id);
        return ResponseEntity.ok(ApiResponse.success("日志删除成功"));
    }
}
