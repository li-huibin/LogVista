package com.lhb.logvista.dto;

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
@Schema(description = "日志查询请求")
public class LogQueryRequest {
    @Schema(description = "搜索关键词", example = "登录")
    private String search;

    @Schema(description = "日志级别：DEBUG/INFO/WARN/ERROR/FATAL", example = "INFO")
    private String severity;

    @Schema(description = "服务", example = "api-gateway")
    private String service;

    @Schema(description = "开始时间", example = "2024-01-15 00:00:00.000")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;

    @Schema(description = "结束时间", example = "2024-01-15 23:59:59.999")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;

    @Schema(description = "页码（从0开始）", example = "0")
    private Integer page;

    @Schema(description = "每页大小", example = "20")
    private Integer size;
}