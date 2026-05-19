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
@Schema(description = "系统设置实体")
public class SystemSetting {
    @Schema(description = "设置ID", example = "1")
    private Long id;

    @Schema(description = "设置类别", example = "general")
    private String category;

    @Schema(description = "设置键", example = "systemName")
    private String settingKey;

    @Schema(description = "设置值", example = "LogVista")
    private String settingValue;

    @Schema(description = "描述", example = "系统名称")
    private String description;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间", example = "2024-01-15 14:30:45")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}