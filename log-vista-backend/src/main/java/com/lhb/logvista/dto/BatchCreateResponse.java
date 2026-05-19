package com.lhb.logvista.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
@Schema(description = "批量创建日志响应")
public class BatchCreateResponse {
    @Schema(description = "成功创建的日志数量", example = "10")
    private Integer count;

    @Schema(description = "响应消息", example = "批量创建成功")
    private String message;
}