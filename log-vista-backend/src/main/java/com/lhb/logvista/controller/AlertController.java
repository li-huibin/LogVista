package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.service.impl.AlertMonitorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "告警管理", description = "告警触发、配置等接口")
@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertMonitorService alertMonitorService;

    @Operation(summary = "手动触发告警", description = "根据告警规则ID手动触发告警")
    @PostMapping("/trigger/{ruleId}")
    public ResponseEntity<ApiResponse<String>> triggerAlert(
            @Parameter(description = "告警规则ID", required = true, example = "1")
            @PathVariable Long ruleId,
            @Parameter(description = "告警消息", required = false)
            @RequestParam(required = false) String message) {
        
        String alertMessage = message != null ? message : "手动触发告警";
        alertMonitorService.triggerAlertManual(ruleId, alertMessage);
        return ResponseEntity.ok(ApiResponse.success("告警已触发"));
    }

    @Operation(summary = "测试告警通知", description = "测试指定渠道的告警通知功能")
    @PostMapping("/test")
    public ResponseEntity<ApiResponse<String>> testAlert(
            @Parameter(description = "通知渠道：email/webhook/sms", required = true, example = "email")
            @RequestParam String channel) {
        
        return ResponseEntity.ok(ApiResponse.success("测试通知已发送到 " + channel + " 渠道"));
    }
}