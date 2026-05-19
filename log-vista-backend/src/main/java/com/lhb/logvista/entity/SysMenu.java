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
@Schema(description = "系统菜单实体")
public class SysMenu {
    @Schema(description = "菜单ID", example = "1")
    private Long id;

    @Schema(description = "父菜单ID", example = "0")
    private Long parentId;

    @Schema(description = "菜单名称", example = "仪表盘")
    private String name;

    @Schema(description = "路由路径", example = "/dashboard")
    private String path;

    @Schema(description = "HTTP请求方法", example = "GET")
    private String httpMethod;

    @Schema(description = "API接口地址", example = "/api/users")
    private String apiPath;

    @Schema(description = "图标", example = "DashboardOutlined")
    private String icon;

    @Schema(description = "组件路径", example = "pages/Dashboard.jsx")
    private String component;

    @Schema(description = "排序号", example = "1")
    private Integer sortOrder;

    @Schema(description = "类型：MENU/BUTTON", example = "MENU")
    private String type;

    @Schema(description = "权限标识", example = "system:menu:view")
    private String permission;

    @Schema(description = "状态：ACTIVE/INACTIVE", example = "ACTIVE")
    private String status;

    @Schema(description = "描述")
    private String description;

    @Schema(description = "创建时间")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}