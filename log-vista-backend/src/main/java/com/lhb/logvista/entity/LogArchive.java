package com.lhb.logvista.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "日志归档实体")
public class LogArchive {
    @Schema(description = "归档ID", example = "1")
    private Long id;

    @Schema(description = "归档日期", example = "2024-01-15")
    private LocalDate archiveDate;

    @Schema(description = "归档文件路径", example = "/archives/logs_20240115.zip")
    private String filePath;

    @Schema(description = "归档文件名", example = "logs_20240115.zip")
    private String fileName;

    @Schema(description = "归档开始时间", example = "2024-01-15 00:00:00")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime archiveStartTime;

    @Schema(description = "归档结束时间", example = "2024-01-15 23:59:59")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime archiveEndTime;

    @Schema(description = "文件大小(字节)", example = "10485760")
    private Long fileSize;

    @Schema(description = "归档记录数", example = "10000")
    private Integer recordCount;

    @Schema(description = "状态(COMPLETED/FAILED/RUNNING)", example = "COMPLETED")
    private String status;

    @Schema(description = "错误信息")
    private String errorMessage;

    @Schema(description = "创建时间", example = "2024-01-15 14:30:45")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间", example = "2024-01-15 14:30:45")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}