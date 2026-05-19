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
@Schema(description = "告警规则实体")
public class AlertRule {
    @Schema(description = "规则ID", example = "1")
    private Long id;

    @Schema(description = "规则名称", example = "Error Alert")
    private String name;

    @Schema(description = "告警级别：DEBUG/INFO/WARN/ERROR/FATAL", example = "ERROR")
    private String severity;

    @Schema(description = "匹配模式（正则表达式）", example = "ERROR.*")
    private String pattern;

    @Schema(description = "阈值", example = "10")
    private Integer threshold;

    @Schema(description = "时间窗口（分钟）", example = "5")
    private Integer timeWindow;

    @Schema(description = "是否启用", example = "true")
    private Boolean enabled;

    @Schema(description = "通知渠道，逗号分隔", example = "email,sms")
    private String notificationChannels;

    @Schema(description = "告警组ID", example = "1")
    private Long groupId;

    @Schema(description = "告警组名称", example = "运维组")
    private String groupName;

    @Schema(description = "描述", example = "当5分钟内ERROR日志超过10条时触发告警")
    private String description;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间", example = "2024-01-15 14:30:45.123")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}