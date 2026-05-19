package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.AlertGroup;
import com.lhb.logvista.entity.AlertGroupEmail;
import com.lhb.logvista.service.AlertGroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "告警组管理", description = "告警组和邮件配置管理接口")
@RestController
@RequestMapping("/api/alert-groups")
@RequiredArgsConstructor
public class AlertGroupController {

    private final AlertGroupService alertGroupService;

    @Operation(summary = "获取所有告警组", description = "获取所有告警组列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AlertGroup>>> getAllGroups() {
        List<AlertGroup> groups = alertGroupService.getAllGroups();
        return ResponseEntity.ok(ApiResponse.success(groups));
    }

    @Operation(summary = "获取告警组详情", description = "根据ID获取告警组详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertGroup>> getGroupById(
            @Parameter(description = "告警组ID", required = true)
            @PathVariable Long id) {
        AlertGroup group = alertGroupService.getGroupById(id);
        return ResponseEntity.ok(ApiResponse.success(group));
    }

    @Operation(summary = "创建告警组", description = "创建新的告警组")
    @PostMapping
    public ResponseEntity<ApiResponse<AlertGroup>> createGroup(
            @RequestBody Map<String, String> request) {
        String name = request.get("name");
        String description = request.get("description");
        AlertGroup group = alertGroupService.createGroup(name, description);
        return ResponseEntity.ok(ApiResponse.success(group));
    }

    @Operation(summary = "更新告警组", description = "更新告警组信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AlertGroup>> updateGroup(
            @Parameter(description = "告警组ID", required = true)
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String name = request.get("name");
        String description = request.get("description");
        AlertGroup group = alertGroupService.updateGroup(id, name, description);
        return ResponseEntity.ok(ApiResponse.success(group));
    }

    @Operation(summary = "删除告警组", description = "删除告警组及其关联的邮件配置")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteGroup(
            @Parameter(description = "告警组ID", required = true)
            @PathVariable Long id) {
        alertGroupService.deleteGroup(id);
        return ResponseEntity.ok(ApiResponse.success("删除成功"));
    }

    @Operation(summary = "获取告警组邮件列表", description = "获取指定告警组的所有邮件地址")
    @GetMapping("/{id}/emails")
    public ResponseEntity<ApiResponse<List<AlertGroupEmail>>> getGroupEmails(
            @Parameter(description = "告警组ID", required = true)
            @PathVariable Long id) {
        List<AlertGroupEmail> emails = alertGroupService.getEmailsByGroupId(id);
        return ResponseEntity.ok(ApiResponse.success(emails));
    }

    @Operation(summary = "添加邮件到告警组", description = "向告警组添加邮件地址")
    @PostMapping("/{id}/emails")
    public ResponseEntity<ApiResponse<String>> addEmailToGroup(
            @Parameter(description = "告警组ID", required = true)
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String email = request.get("email");
        alertGroupService.addEmailToGroup(id, email);
        return ResponseEntity.ok(ApiResponse.success("添加成功"));
    }

    @Operation(summary = "从告警组移除邮件", description = "从告警组移除指定邮件")
    @DeleteMapping("/emails/{emailId}")
    public ResponseEntity<ApiResponse<String>> removeEmailFromGroup(
            @Parameter(description = "邮件ID", required = true)
            @PathVariable Long emailId) {
        alertGroupService.removeEmailFromGroup(emailId);
        return ResponseEntity.ok(ApiResponse.success("移除成功"));
    }
}