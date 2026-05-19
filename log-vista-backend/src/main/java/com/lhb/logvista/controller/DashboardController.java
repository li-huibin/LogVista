package com.lhb.logvista.controller;

import com.lhb.logvista.dto.*;
import com.lhb.logvista.dto.*;
import com.lhb.logvista.service.LogService;
import com.lhb.logvista.service.LogSourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Tag(name = "仪表盘", description = "仪表盘统计数据接口，包括日志统计、趋势分析、分布统计等")
@Slf4j
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final LogService logService;
    private final LogSourceService logSourceService;

    @Operation(summary = "获取仪表盘完整统计数据", description = "获取仪表盘展示所需的所有统计数据，包括日志总数、错误数、警告数、日志趋势、级别分布、来源分布和错误趋势")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        DashboardStatsDTO statsDTO = logService.getDashboardStats(startTime);
        Integer activeSources = logSourceService.getActiveSourceCount();

        List<DashboardStatsResponse.TrendData> logsTrend = Arrays.asList(
                DashboardStatsResponse.TrendData.builder().time("00:00").count(4521L).build(),
                DashboardStatsResponse.TrendData.builder().time("04:00").count(3210L).build(),
                DashboardStatsResponse.TrendData.builder().time("08:00").count(8932L).build(),
                DashboardStatsResponse.TrendData.builder().time("12:00").count(12321L).build(),
                DashboardStatsResponse.TrendData.builder().time("16:00").count(15234L).build(),
                DashboardStatsResponse.TrendData.builder().time("20:00").count(11234L).build(),
                DashboardStatsResponse.TrendData.builder().time("24:00").count(8921L).build()
        );

        List<DashboardStatsResponse.DistributionData> severityDistribution = Arrays.asList(
                DashboardStatsResponse.DistributionData.builder().name("ERROR").value(statsDTO.getErrorCount()).color("#ff4d4f").build(),
                DashboardStatsResponse.DistributionData.builder().name("WARN").value(statsDTO.getWarnCount()).color("#faad14").build(),
                DashboardStatsResponse.DistributionData.builder().name("INFO").value(statsDTO.getInfoCount()).color("#1890ff").build(),
                DashboardStatsResponse.DistributionData.builder().name("DEBUG").value(statsDTO.getDebugCount()).color("#8c8c8c").build(),
                DashboardStatsResponse.DistributionData.builder().name("TRACE").value(statsDTO.getTraceCount()).color("#d9d9d9").build()
        );

        List<DashboardStatsResponse.SourceDistribution> sourceDistribution = logService.getSourceDistribution(startTime);
        if (sourceDistribution.isEmpty()) {
            sourceDistribution = Arrays.asList(
                    DashboardStatsResponse.SourceDistribution.builder().source("api-gateway").count(15234L).build(),
                    DashboardStatsResponse.SourceDistribution.builder().source("auth-service").count(12890L).build(),
                    DashboardStatsResponse.SourceDistribution.builder().source("user-service").count(11234L).build(),
                    DashboardStatsResponse.SourceDistribution.builder().source("order-service").count(9876L).build(),
                    DashboardStatsResponse.SourceDistribution.builder().source("payment-service").count(8765L).build()
            );
        }

        List<DashboardStatsResponse.TrendData> errorTrend = Arrays.asList(
                DashboardStatsResponse.TrendData.builder().time("00:00").count(45L).build(),
                DashboardStatsResponse.TrendData.builder().time("04:00").count(32L).build(),
                DashboardStatsResponse.TrendData.builder().time("08:00").count(89L).build(),
                DashboardStatsResponse.TrendData.builder().time("12:00").count(123L).build(),
                DashboardStatsResponse.TrendData.builder().time("16:00").count(156L).build(),
                DashboardStatsResponse.TrendData.builder().time("20:00").count(98L).build(),
                DashboardStatsResponse.TrendData.builder().time("24:00").count(67L).build()
        );

        DashboardStatsResponse response = DashboardStatsResponse.builder()
                .totalLogs(statsDTO.getTotalLogs())
                .errorCount(statsDTO.getErrorCount())
                .warnCount(statsDTO.getWarnCount())
                .activeSources(activeSources)
                .logsTrend(logsTrend)
                .severityDistribution(severityDistribution)
                .sourceDistribution(sourceDistribution)
                .errorTrend(errorTrend)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取日志统计概要", description = "获取日志统计的基本信息，包括日志总数、错误日志数、警告日志数和活跃来源数")
    @GetMapping("/stats/log-summary")
    public ResponseEntity<ApiResponse<LogStatsResponse>> getLogSummary(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        DashboardStatsDTO statsDTO = logService.getDashboardStats(startTime);
        Integer activeSources = logSourceService.getActiveSourceCount();

        LogStatsResponse response = LogStatsResponse.builder()
                .totalLogs(statsDTO.getTotalLogs())
                .errorCount(statsDTO.getErrorCount())
                .warnCount(statsDTO.getWarnCount())
                .activeSources(activeSources)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取日志趋势数据", description = "获取指定时间范围内的日志趋势数据，用于展示日志数量随时间的变化。当hours<=24时按小时统计，hours>24时按日期统计")
    @GetMapping("/stats/log-trend")
    public ResponseEntity<ApiResponse<LogTrendResponse>> getLogTrend(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        List<Map<String, Object>> rawResult = logService.getLogTrend(startTime, hours);
        List<LogTrendResponse.TrendData> trendData = rawResult.stream()
                .map(map -> LogTrendResponse.TrendData.builder()
                        .time((String) map.get("time"))
                        .count(((Number) map.get("count")).longValue())
                        .build())
                .collect(java.util.stream.Collectors.toList());

        LogTrendResponse response = LogTrendResponse.builder()
                .data(trendData)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取日志级别分布", description = "获取指定时间范围内各级别日志的分布统计，用于饼图展示")
    @GetMapping("/stats/severity-distribution")
    public ResponseEntity<ApiResponse<SeverityDistributionResponse>> getSeverityDistribution(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        DashboardStatsDTO statsDTO = logService.getDashboardStats(startTime);

        List<SeverityDistributionResponse.DistributionData> distributionData = Arrays.asList(
                SeverityDistributionResponse.DistributionData.builder().name("ERROR").value(statsDTO.getErrorCount()).color("#ff4d4f").build(),
                SeverityDistributionResponse.DistributionData.builder().name("WARN").value(statsDTO.getWarnCount()).color("#faad14").build(),
                SeverityDistributionResponse.DistributionData.builder().name("INFO").value(statsDTO.getInfoCount()).color("#1890ff").build(),
                SeverityDistributionResponse.DistributionData.builder().name("DEBUG").value(statsDTO.getDebugCount()).color("#8c8c8c").build(),
                SeverityDistributionResponse.DistributionData.builder().name("TRACE").value(statsDTO.getTraceCount()).color("#d9d9d9").build()
        );

        SeverityDistributionResponse response = SeverityDistributionResponse.builder()
                .data(distributionData)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取错误率趋势", description = "获取指定时间范围内错误日志的趋势数据，用于展示错误数量随时间的变化。当hours<=24时按小时统计，hours>24时按日期统计")
    @GetMapping("/stats/error-trend")
    public ResponseEntity<ApiResponse<ErrorRateTrendResponse>> getErrorTrend(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        List<Map<String, Object>> rawResult = logService.getErrorTrend(startTime, hours);
        List<ErrorRateTrendResponse.TrendData> trendData = rawResult.stream()
                .map(map -> ErrorRateTrendResponse.TrendData.builder()
                        .time((String) map.get("time"))
                        .count(((Number) map.get("count")).longValue())
                        .build())
                .collect(java.util.stream.Collectors.toList());

        ErrorRateTrendResponse response = ErrorRateTrendResponse.builder()
                .data(trendData)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取日志来源分布", description = "获取指定时间范围内各日志来源的分布统计，用于柱状图展示")
    @GetMapping("/stats/source-distribution")
    public ResponseEntity<ApiResponse<SourceDistributionResponse>> getSourceDistribution(
            @Parameter(description = "时间范围（小时），默认：24", example = "24")
            @RequestParam(defaultValue = "24") Integer hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);

        List<DashboardStatsResponse.SourceDistribution> sourceDist = logService.getSourceDistribution(startTime);

        List<SourceDistributionResponse.SourceData> distributionData;
        if (sourceDist.isEmpty()) {
            distributionData = new ArrayList<>();
        } else {
            distributionData = sourceDist.stream()
                    .map(sd -> SourceDistributionResponse.SourceData.builder()
                            .source(sd.getSource())
                            .count(sd.getCount())
                            .build())
                    .collect(java.util.stream.Collectors.toList());
        }

        SourceDistributionResponse response = SourceDistributionResponse.builder()
                .data(distributionData)
                .build();

        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
