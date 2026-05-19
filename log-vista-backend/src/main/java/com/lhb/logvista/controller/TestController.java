package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "测试接口", description = "服务健康检查和测试接口")
@RestController
@RequestMapping("/api/test")
public class TestController {

    @Operation(summary = "健康检查", description = "检查服务健康状态")
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "log-vista-backend");
        return ResponseEntity.ok(ApiResponse.success(health));
    }

    @Operation(summary = "测试接口", description = "简单的测试接口，返回问候信息")
    @GetMapping("/hello")
    public ResponseEntity<ApiResponse<String>> hello() {
        return ResponseEntity.ok(ApiResponse.success("Hello from LogVista Backend!"));
    }
}