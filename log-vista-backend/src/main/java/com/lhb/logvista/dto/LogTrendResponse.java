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
@Schema(description = "日志趋势响应")
public class LogTrendResponse {
    @Schema(description = "趋势数据列表")
    private List<TrendData> data;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "趋势数据项")
    public static class TrendData {
        @Schema(description = "时间", example = "14:00")
        private String time;

        @Schema(description = "日志数量", example = "4521")
        private Long count;
    }
}