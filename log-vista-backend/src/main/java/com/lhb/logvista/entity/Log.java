package com.lhb.logvista.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;
import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "日志实体")
public class Log {
    @Schema(description = "日志ID", example = "1")
    private Long id;

    @Schema(description = "链路追踪ID", example = "0ad1348f1403169275002100356696")
    private String traceId;

    @Schema(description = "跨度ID", example = "span-def456")
    private String spanId;

    @Schema(description = "日志级别：DEBUG/INFO/WARN/ERROR/FATAL", example = "INFO")
    private String severity;

    @Schema(description = "日志来源", example = "api-gateway")
    private String source;

    @Schema(description = "服务名称", example = "user-service")
    private String service;

    @Schema(description = "主机名", example = "localhost")
    private String host;

    @Schema(description = "日志消息", example = "用户登录成功")
    private String message;

    @Schema(description = "用户ID", example = "user-001")
    private String userId;

    @Schema(description = "耗时（毫秒）", example = "150")
    private Long duration;

    @Schema(description = "状态码", example = "200")
    private Integer statusCode;

    @Schema(description = "HTTP方法", example = "POST")
    private String method;

    @Schema(description = "请求路径", example = "/api/v1/login")
    private String path;

    @Schema(description = "用户代理", example = "Mozilla/5.0")
    private String userAgent;

    @Schema(description = "IP地址", example = "192.168.1.1")
    private String ip;

    @Schema(description = "线程名称", example = "main")
    private String threadName;

    @Schema(description = "类名", example = "com.lhb.logvista.service.LogService")
    private String className;

    @Schema(description = "日志时间戳", example = "2024-01-15 14:30:45.123")
    private String timestamp;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createdAt;
}