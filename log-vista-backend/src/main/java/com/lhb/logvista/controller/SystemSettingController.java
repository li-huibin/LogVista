package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.service.SystemSettingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "系统设置管理", description = "系统设置查询、保存等接口")
@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SystemSettingController {

    private final SystemSettingService systemSettingService;

    @Operation(summary = "获取所有设置", description = "获取所有系统设置，按类别分组")
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Map<String, Object>>>> getAllSettings() {
        Map<String, Map<String, Object>> settings = systemSettingService.getAllSettings();
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "获取指定类别的设置", description = "根据类别获取系统设置")
    @GetMapping("/{category}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettingsByCategory(
            @Parameter(description = "设置类别", required = true, example = "general")
            @PathVariable String category) {
        Map<String, Object> settings = systemSettingService.getSettingsByCategory(category);
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "获取单个设置", description = "根据类别和键获取单个设置值")
    @GetMapping("/{category}/{key}")
    public ResponseEntity<ApiResponse<Object>> getSetting(
            @Parameter(description = "设置类别", required = true, example = "general")
            @PathVariable String category,
            @Parameter(description = "设置键", required = true, example = "systemName")
            @PathVariable String key) {
        Object value = systemSettingService.getSetting(category, key);
        return ResponseEntity.ok(ApiResponse.success(value));
    }

    @Operation(summary = "保存指定类别的设置", description = "保存指定类别的所有设置")
    @PutMapping("/{category}")
    public ResponseEntity<ApiResponse<String>> saveSettings(
            @Parameter(description = "设置类别", required = true, example = "general")
            @PathVariable String category,
            @Parameter(description = "设置数据", required = true)
            @RequestBody Map<String, Object> settings) {
        systemSettingService.saveSettings(category, settings);
        return ResponseEntity.ok(ApiResponse.success("设置保存成功"));
    }

    @Operation(summary = "保存单个设置", description = "保存单个设置项")
    @PutMapping("/{category}/{key}")
    public ResponseEntity<ApiResponse<String>> saveSetting(
            @Parameter(description = "设置类别", required = true, example = "general")
            @PathVariable String category,
            @Parameter(description = "设置键", required = true, example = "systemName")
            @PathVariable String key,
            @Parameter(description = "设置值", required = true)
            @RequestBody Object value) {
        systemSettingService.saveSetting(category, key, value);
        return ResponseEntity.ok(ApiResponse.success("设置保存成功"));
    }

    @Operation(summary = "获取通用设置", description = "获取通用设置")
    @GetMapping("/general")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGeneralSettings() {
        Map<String, Object> settings = systemSettingService.getSettingsByCategory("general");
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "保存通用设置", description = "保存通用设置")
    @PutMapping("/general")
    public ResponseEntity<ApiResponse<String>> saveGeneralSettings(
            @Parameter(description = "通用设置数据", required = true)
            @RequestBody Map<String, Object> settings) {
        systemSettingService.saveSettings("general", settings);
        return ResponseEntity.ok(ApiResponse.success("通用设置保存成功"));
    }

    @Operation(summary = "获取通知设置", description = "获取通知设置")
    @GetMapping("/notification")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNotificationSettings() {
        Map<String, Object> settings = systemSettingService.getSettingsByCategory("notification");
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "保存通知设置", description = "保存通知设置")
    @PutMapping("/notification")
    public ResponseEntity<ApiResponse<String>> saveNotificationSettings(
            @Parameter(description = "通知设置数据", required = true)
            @RequestBody Map<String, Object> settings) {
        systemSettingService.saveSettings("notification", settings);
        return ResponseEntity.ok(ApiResponse.success("通知设置保存成功"));
    }

    @Operation(summary = "获取数据管理设置", description = "获取数据管理设置")
    @GetMapping("/data")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDataSettings() {
        Map<String, Object> settings = systemSettingService.getSettingsByCategory("data");
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "保存数据管理设置", description = "保存数据管理设置")
    @PutMapping("/data")
    public ResponseEntity<ApiResponse<String>> saveDataSettings(
            @Parameter(description = "数据管理设置数据", required = true)
            @RequestBody Map<String, Object> settings) {
        systemSettingService.saveSettings("data", settings);
        return ResponseEntity.ok(ApiResponse.success("数据管理设置保存成功"));
    }

    @Operation(summary = "获取安全设置", description = "获取安全设置")
    @GetMapping("/security")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSecuritySettings() {
        Map<String, Object> settings = systemSettingService.getSettingsByCategory("security");
        return ResponseEntity.ok(ApiResponse.success(settings));
    }

    @Operation(summary = "保存安全设置", description = "保存安全设置")
    @PutMapping("/security")
    public ResponseEntity<ApiResponse<String>> saveSecuritySettings(
            @Parameter(description = "安全设置数据", required = true)
            @RequestBody Map<String, Object> settings) {
        systemSettingService.saveSettings("security", settings);
        return ResponseEntity.ok(ApiResponse.success("安全设置保存成功"));
    }
}