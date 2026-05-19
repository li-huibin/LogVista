package com.lhb.logvista.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "仪表盘统计DTO")
public class DashboardStatsDTO {
    @Schema(description = "日志总数", example = "10000")
    private Long totalLogs;

    @Schema(description = "错误日志数", example = "50")
    private Long errorCount;

    @Schema(description = "警告日志数", example = "200")
    private Long warnCount;

    @Schema(description = "INFO日志数", example = "5000")
    private Long infoCount;

    @Schema(description = "DEBUG日志数", example = "3000")
    private Long debugCount;

    @Schema(description = "TRACE日志数", example = "1000")
    private Long traceCount;
}