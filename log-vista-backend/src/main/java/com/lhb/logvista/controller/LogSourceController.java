package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.LogSource;
import com.lhb.logvista.service.LogSourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "日志源管理", description = "日志源查询、创建、更新、删除等接口")
@RestController
@RequestMapping("/api/sources")
@RequiredArgsConstructor
public class LogSourceController {

    private final LogSourceService logSourceService;

    @Operation(summary = "获取所有日志源", description = "获取系统中所有日志源列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<LogSource>>> getAllSources() {
        List<LogSource> sources = logSourceService.getAllSources();
        return ResponseEntity.ok(ApiResponse.success(sources));
    }

    @Operation(summary = "根据ID获取日志源", description = "根据日志源ID获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LogSource>> getSourceById(
            @Parameter(description = "日志源ID", required = true, example = "1")
            @PathVariable Long id) {
        LogSource source = logSourceService.getSourceById(id);
        return ResponseEntity.ok(ApiResponse.success(source));
    }

    @Operation(summary = "获取活跃日志源", description = "获取所有状态为活跃的日志源")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<LogSource>>> getActiveSources() {
        List<LogSource> sources = logSourceService.getActiveSources();
        return ResponseEntity.ok(ApiResponse.success(sources));
    }

    @Operation(summary = "创建日志源", description = "创建新的日志源")
    @PostMapping
    public ResponseEntity<ApiResponse<LogSource>> createSource(
            @Parameter(description = "日志源信息", required = true)
            @RequestBody LogSource source) {
        LogSource created = logSourceService.createSource(source);
        return ResponseEntity.ok(ApiResponse.success("日志源创建成功", created));
    }

    @Operation(summary = "更新日志源", description = "根据ID更新日志源信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<LogSource>> updateSource(
            @Parameter(description = "日志源ID", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "日志源信息", required = true)
            @RequestBody LogSource source) {
        LogSource updated = logSourceService.updateSource(id, source);
        return ResponseEntity.ok(ApiResponse.success("日志源更新成功", updated));
    }

    @Operation(summary = "删除日志源", description = "根据ID删除日志源")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteSource(
            @Parameter(description = "日志源ID", required = true, example = "1")
            @PathVariable Long id) {
        logSourceService.deleteSource(id);
        return ResponseEntity.ok(ApiResponse.success("日志源删除成功"));
    }

    @Operation(summary = "切换日志源状态", description = "切换日志源的启用/禁用状态")
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<String>> toggleSource(
            @Parameter(description = "日志源ID", required = true, example = "1")
            @PathVariable Long id) {
        logSourceService.toggleSource(id);
        return ResponseEntity.ok(ApiResponse.success("日志源状态更新成功"));
    }
}