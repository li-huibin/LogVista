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
@Schema(description = "日志统计响应")
public class LogStatsResponse {
    @Schema(description = "日志总数", example = "10000")
    private Long totalLogs;

    @Schema(description = "错误日志数", example = "50")
    private Long errorCount;

    @Schema(description = "警告日志数", example = "200")
    private Long warnCount;

    @Schema(description = "活跃来源数", example = "10")
    private Integer activeSources;
}