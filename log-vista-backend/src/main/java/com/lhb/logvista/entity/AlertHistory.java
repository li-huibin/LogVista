package com.lhb.logvista.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "告警历史实体")
public class AlertHistory {
    @Schema(description = "告警ID", example = "1")
    private Long id;

    @Schema(description = "关联的告警规则ID", example = "1")
    private Long ruleId;

    @Schema(description = "告警级别：DEBUG/INFO/WARN/ERROR/FATAL", example = "ERROR")
    private String severity;

    @Schema(description = "告警消息", example = "错误日志超过阈值")
    private String message;

    @Schema(description = "告警来源", example = "api-gateway")
    private String source;

    @Schema(description = "告警组名称", example = "运维组")
    private String groupName;

    @Schema(description = "发生时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime occurredAt;

    @Schema(description = "是否已解决", example = "false")
    private Boolean resolved;

    @Schema(description = "解决时间", example = "2024-01-15 14:35:00.000")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime resolvedAt;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
}