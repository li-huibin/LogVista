package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.AlertHistory;
import com.lhb.logvista.service.AlertHistoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.web.bind.annotation.RequestBody;

@Tag(name = "告警历史管理", description = "告警历史查询、创建、解决等接口")
@RestController
@RequestMapping("/api/alerts/history")
@RequiredArgsConstructor
public class AlertHistoryController {

    private final AlertHistoryService alertHistoryService;

    @Operation(summary = "获取告警历史", description = "获取告警历史列表，可按解决状态筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AlertHistory>>> getAllHistory(
            @Parameter(description = "是否已解决：true/false")
            @RequestParam(required = false) Boolean resolved) {
        List<AlertHistory> history;
        if (resolved != null) {
            history = alertHistoryService.getHistoryByResolved(resolved);
        } else {
            history = alertHistoryService.getAllHistory();
        }
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @Operation(summary = "根据规则ID获取告警历史", description = "获取指定告警规则触发的告警历史")
    @GetMapping("/rule/{ruleId}")
    public ResponseEntity<ApiResponse<List<AlertHistory>>> getHistoryByRuleId(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long ruleId) {
        List<AlertHistory> history = alertHistoryService.getHistoryByRuleId(ruleId);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @Operation(summary = "获取活跃告警", description = "获取所有未解决的活跃告警")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<AlertHistory>>> getActiveAlerts() {
        List<AlertHistory> alerts = alertHistoryService.getActiveAlerts();
        return ResponseEntity.ok(ApiResponse.success(alerts));
    }

    @Operation(summary = "创建告警", description = "手动触发一条告警")
    @PostMapping
    public ResponseEntity<ApiResponse<AlertHistory>> createAlert(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @RequestParam Long ruleId,
            @Parameter(description = "告警消息", required = true)
            @RequestParam String message,
            @Parameter(description = "告警来源")
            @RequestParam(required = false) String source) {
        AlertHistory alert = alertHistoryService.createAlert(ruleId, message, source);
        return ResponseEntity.ok(ApiResponse.success("告警触发成功", alert));
    }

    @Operation(summary = "解决告警", description = "将告警标记为已解决")
    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ApiResponse<String>> resolveAlert(
            @Parameter(description = "告警ID", required = true, example = "1")
            @PathVariable Long id) {
        alertHistoryService.resolveAlert(id);
        return ResponseEntity.ok(ApiResponse.success("告警已解决"));
    }

    @Operation(summary = "删除告警记录", description = "删除指定的告警历史记录")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteAlert(
            @Parameter(description = "告警ID", required = true, example = "1")
            @PathVariable Long id) {
        alertHistoryService.deleteAlert(id);
        return ResponseEntity.ok(ApiResponse.success("告警记录删除成功"));
    }

    @Operation(summary = "批量解决告警", description = "批量将多个告警标记为已解决")
    @PatchMapping("/batch/resolve")
    public ResponseEntity<ApiResponse<String>> resolveAlerts(
            @RequestBody List<Long> ids) {
        alertHistoryService.resolveAlerts(ids);
        return ResponseEntity.ok(ApiResponse.success("告警批量解决成功"));
    }
}