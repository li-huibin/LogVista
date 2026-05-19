package com.lhb.logvista.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "仪表盘统计响应")
public class DashboardStatsResponse {
    @Schema(description = "日志总数", example = "10000")
    private Long totalLogs;

    @Schema(description = "错误日志数", example = "50")
    private Long errorCount;

    @Schema(description = "警告日志数", example = "200")
    private Long warnCount;

    @Schema(description = "活跃来源数", example = "10")
    private Integer activeSources;

    @Schema(description = "日志趋势数据")
    private List<TrendData> logsTrend;

    @Schema(description = "级别分布数据")
    private List<DistributionData> severityDistribution;

    @Schema(description = "来源分布数据")
    private List<SourceDistribution> sourceDistribution;

    @Schema(description = "错误趋势数据")
    private List<TrendData> errorTrend;

    @Schema(description = "性能指标")
    private PerformanceMetrics performance;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "趋势数据项")
    public static class TrendData {
        @Schema(description = "时间", example = "14:00")
        private String time;

        @Schema(description = "数量", example = "4521")
        private Long count;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "分布数据项")
    public static class DistributionData {
        @Schema(description = "名称", example = "ERROR")
        private String name;

        @Schema(description = "值", example = "50")
        private Long value;

        @Schema(description = "颜色", example = "#ff4d4f")
        private String color;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "来源分布数据项")
    public static class SourceDistribution {
        @Schema(description = "来源名称", example = "api-gateway")
        private String source;

        @Schema(description = "数量", example = "15234")
        private Long count;
    }
}