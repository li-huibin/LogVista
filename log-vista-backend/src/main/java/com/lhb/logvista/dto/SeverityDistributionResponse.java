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
@Schema(description = "日志级别分布响应")
public class SeverityDistributionResponse {
    @Schema(description = "级别分布数据列表")
    private List<DistributionData> data;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "分布数据项")
    public static class DistributionData {
        @Schema(description = "级别名称", example = "ERROR")
        private String name;

        @Schema(description = "数量", example = "50")
        private Long value;

        @Schema(description = "颜色", example = "#ff4d4f")
        private String color;
    }
}