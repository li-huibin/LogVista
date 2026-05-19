package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.service.AlertRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "告警规则管理", description = "告警规则查询、创建、更新、删除等接口")
@RestController
@RequestMapping("/api/alerts/rules")
@RequiredArgsConstructor
public class AlertRuleController {

    private final AlertRuleService alertRuleService;

    @Operation(summary = "获取所有告警规则", description = "获取系统中所有告警规则列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AlertRule>>> getAllRules() {
        List<AlertRule> rules = alertRuleService.getAllRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "根据ID获取告警规则", description = "根据告警规则ID获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertRule>> getRuleById(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long id) {
        AlertRule rule = alertRuleService.getRuleById(id);
        return ResponseEntity.ok(ApiResponse.success(rule));
    }

    @Operation(summary = "获取启用的告警规则", description = "获取所有状态为启用的告警规则")
    @GetMapping("/enabled")
    public ResponseEntity<ApiResponse<List<AlertRule>>> getEnabledRules() {
        List<AlertRule> rules = alertRuleService.getEnabledRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "创建告警规则", description = "创建新的告警规则")
    @PostMapping
    public ResponseEntity<ApiResponse<AlertRule>> createRule(
            @Parameter(description = "告警规则信息", required = true)
            @RequestBody AlertRule rule) {
        AlertRule created = alertRuleService.createRule(rule);
        return ResponseEntity.ok(ApiResponse.success("告警规则创建成功", created));
    }

    @Operation(summary = "更新告警规则", description = "根据ID更新告警规则信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertRule>> updateRule(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "告警规则信息", required = true)
            @RequestBody AlertRule rule) {
        AlertRule updated = alertRuleService.updateRule(id, rule);
        return ResponseEntity.ok(ApiResponse.success("告警规则更新成功", updated));
    }

    @Operation(summary = "删除告警规则", description = "根据ID删除告警规则")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteRule(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long id) {
        alertRuleService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("告警规则删除成功"));
    }

    @Operation(summary = "切换告警规则状态", description = "切换告警规则的启用/禁用状态")
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<String>> toggleRule(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long id) {
        alertRuleService.toggleRule(id);
        return ResponseEntity.ok(ApiResponse.success("告警规则状态更新成功"));
    }
}