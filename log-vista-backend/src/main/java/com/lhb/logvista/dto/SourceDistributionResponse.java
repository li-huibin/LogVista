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
@Schema(description = "日志来源分布响应")
public class SourceDistributionResponse {
    @Schema(description = "来源分布数据列表")
    private List<SourceData> data;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "来源数据项")
    public static class SourceData {
        @Schema(description = "来源名称", example = "api-gateway")
        private String source;

        @Schema(description = "日志数量", example = "15234")
        private Long count;
    }
}