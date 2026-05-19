package com.lhb.logvista.dto;

import com.lhb.logvista.entity.Log;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.List;

@Data
@Schema(description = "批量创建日志请求")
public class LogBatchRequest {
    @Schema(description = "日志列表", required = true)
    private List<Log> logs;
}