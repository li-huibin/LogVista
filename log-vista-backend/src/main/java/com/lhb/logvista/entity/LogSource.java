package com.lhb.logvista.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "日志源实体")
public class LogSource {
    @Schema(description = "日志源ID", example = "1")
    private Long id;

    @Schema(description = "日志源名称", example = "api-gateway")
    private String name;

    @Schema(description = "类型：FILE/SYSLOG/HTTP", example = "FILE")
    private String type;

    @Schema(description = "主机地址", example = "localhost")
    private String host;

    @Schema(description = "端口", example = "514")
    private Integer port;

    @Schema(description = "路径", example = "/var/log/app.log")
    private String path;

    @Schema(description = "用户名")
    private String username;

    @Schema(description = "密码")
    private String password;

    @Schema(description = "状态：ACTIVE/INACTIVE", example = "ACTIVE")
    private String status;

    @Schema(description = "描述", example = "API网关日志源")
    private String description;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}