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
@Schema(description = "分页响应")
public class PageResponse<T> {
    @Schema(description = "数据列表")
    private List<T> content;

    @Schema(description = "总元素数", example = "100")
    private Long totalElements;

    @Schema(description = "总页数", example = "10")
    private Integer totalPages;

    @Schema(description = "当前页码", example = "0")
    private Integer currentPage;

    @Schema(description = "每页大小", example = "20")
    private Integer pageSize;
}
