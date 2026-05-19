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
@Schema(description = "错误率趋势响应")
public class ErrorRateTrendResponse {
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

        @Schema(description = "错误数量", example = "45")
        private Long count;
    }
}