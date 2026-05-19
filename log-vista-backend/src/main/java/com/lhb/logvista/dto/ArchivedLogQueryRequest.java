package com.lhb.logvista.dto;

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
@Schema(description = "归档日志查询请求")
public class ArchivedLogQueryRequest {
    @Schema(description = "归档文件名（可选，如果不指定则按时间范围查询）", example = "logs_20240115000000_20240115235959")
    private String fileName;

    @Schema(description = "日志级别：DEBUG/INFO/WARN/ERROR/FATAL", example = "INFO")
    private String severity;

    @Schema(description = "服务名称", example = "user-service")
    private String service;

    @Schema(description = "日志来源", example = "api-gateway")
    private String source;

    @Schema(description = "消息关键词", example = "登录")
    private String message;

    @Schema(description = "链路追踪ID", example = "trace-abc123")
    private String traceId;

    @Schema(description = "开始时间", example = "2024-01-15 00:00:00")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间", example = "2024-01-15 23:59:59")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "页码（从0开始）", example = "0")
    private Integer page;

    @Schema(description = "每页大小", example = "20")
    private Integer size;
}