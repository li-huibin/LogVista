package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.SysMenu;
import com.lhb.logvista.service.SysMenuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "菜单管理", description = "系统菜单管理接口")
@RestController
@RequestMapping("/api/menus")
@RequiredArgsConstructor
public class SysMenuController {
    private final SysMenuService sysMenuService;

    @Operation(summary = "获取所有菜单", description = "获取系统所有菜单列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<SysMenu>>> getAllMenus() {
        List<SysMenu> menus = sysMenuService.getAllMenus();
        return ResponseEntity.ok(ApiResponse.success(menus));
    }

    @Operation(summary = "获取菜单详情", description = "根据ID获取菜单详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SysMenu>> getMenuById(
            @Parameter(description = "菜单ID", required = true, example = "1")
            @PathVariable Long id) {
        SysMenu menu = sysMenuService.getMenuById(id);
        return ResponseEntity.ok(ApiResponse.success(menu));
    }

    @Operation(summary = "获取子菜单", description = "根据父菜单ID获取子菜单列表")
    @GetMapping("/parent/{parentId}")
    public ResponseEntity<ApiResponse<List<SysMenu>>> getMenusByParentId(
            @Parameter(description = "父菜单ID", required = true, example = "0")
            @PathVariable Long parentId) {
        List<SysMenu> menus = sysMenuService.getMenusByParentId(parentId);
        return ResponseEntity.ok(ApiResponse.success(menus));
    }

    @Operation(summary = "创建菜单", description = "创建新的系统菜单")
    @PostMapping
    public ResponseEntity<ApiResponse<SysMenu>> createMenu(@RequestBody SysMenu menu) {
        SysMenu created = sysMenuService.createMenu(menu);
        return ResponseEntity.ok(ApiResponse.success(created));
    }

    @Operation(summary = "更新菜单", description = "更新菜单信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SysMenu>> updateMenu(
            @Parameter(description = "菜单ID", required = true, example = "1")
            @PathVariable Long id,
            @RequestBody SysMenu menu) {
        menu.setId(id);
        SysMenu updated = sysMenuService.updateMenu(menu);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    @Operation(summary = "删除菜单", description = "删除菜单及其所有子菜单")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteMenu(
            @Parameter(description = "菜单ID", required = true, example = "1")
            @PathVariable Long id) {
        sysMenuService.deleteMenu(id);
        return ResponseEntity.ok(ApiResponse.success("菜单删除成功"));
    }

    @Operation(summary = "获取当前用户权限菜单", description = "根据用户ID获取该用户拥有权限的菜单列表")
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<SysMenu>>> getMenusByUserId(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long userId) {
        List<SysMenu> menus = sysMenuService.getMenusByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(menus));
    }
}