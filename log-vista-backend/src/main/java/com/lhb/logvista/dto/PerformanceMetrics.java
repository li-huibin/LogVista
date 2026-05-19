package com.lhb.logvista.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "性能指标")
public class PerformanceMetrics {
    @Schema(description = "总耗时（毫秒）", example = "150")
    private Long totalTime;

    @Schema(description = "数据库查询时间（毫秒）", example = "80")
    private Long dbQueryTime;

    @Schema(description = "缓存查询时间（毫秒）", example = "20")
    private Long cacheTime;

    @Schema(description = "处理时间（毫秒）", example = "50")
    private Long processingTime;

    @Schema(description = "各任务耗时")
    @Builder.Default
    private Map<String, Long> taskTimes = new HashMap<>();

    @Schema(description = "是否缓存命中", example = "true")
    private Boolean cacheHit;

    @Schema(description = "并发任务数", example = "5")
    private Integer concurrentTasks;

    @Schema(description = "完成任务数", example = "5")
    private Integer completedTasks;

    @Schema(description = "失败任务数", example = "0")
    private Integer failedTasks;
}