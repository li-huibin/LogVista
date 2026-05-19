package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.entity.SysMenu;
import com.lhb.logvista.entity.SysRole;
import com.lhb.logvista.service.SysMenuService;
import com.lhb.logvista.service.SysRoleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "角色管理", description = "系统角色管理接口")
@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class SysRoleController {
    private final SysRoleService sysRoleService;
    private final SysMenuService sysMenuService;

    @Operation(summary = "获取所有角色", description = "获取系统所有角色列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<SysRole>>> getAllRoles() {
        List<SysRole> roles = sysRoleService.getAllRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }

    @Operation(summary = "获取角色详情", description = "根据ID获取角色详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SysRole>> getRoleById(
            @Parameter(description = "角色ID", required = true, example = "1")
            @PathVariable Long id) {
        SysRole role = sysRoleService.getRoleById(id);
        return ResponseEntity.ok(ApiResponse.success(role));
    }

    @Operation(summary = "获取角色菜单", description = "根据角色ID获取已分配的菜单")
    @GetMapping("/{id}/menus")
    public ResponseEntity<ApiResponse<List<SysMenu>>> getRoleMenus(
            @Parameter(description = "角色ID", required = true, example = "1")
            @PathVariable Long id) {
        List<SysMenu> menus = sysMenuService.getMenusByRoleId(id);
        return ResponseEntity.ok(ApiResponse.success(menus));
    }

    @Operation(summary = "创建角色", description = "创建新的系统角色")
    @PostMapping
    public ResponseEntity<ApiResponse<SysRole>> createRole(@RequestBody SysRole role) {
        SysRole created = sysRoleService.createRole(role);
        return ResponseEntity.ok(ApiResponse.success(created));
    }

    @Operation(summary = "更新角色", description = "更新角色信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SysRole>> updateRole(
            @Parameter(description = "角色ID", required = true, example = "1")
            @PathVariable Long id,
            @RequestBody SysRole role) {
        role.setId(id);
        SysRole updated = sysRoleService.updateRole(role);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    @Operation(summary = "删除角色", description = "删除角色及其关联的菜单权限")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteRole(
            @Parameter(description = "角色ID", required = true, example = "1")
            @PathVariable Long id) {
        sysRoleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success("角色删除成功"));
    }

    @Operation(summary = "分配菜单权限", description = "为角色分配菜单权限")
    @PostMapping("/{id}/menus")
    public ResponseEntity<ApiResponse<String>> assignMenus(
            @Parameter(description = "角色ID", required = true, example = "1")
            @PathVariable Long id,
            @RequestBody List<Long> menuIds) {
        sysRoleService.assignMenus(id, menuIds);
        return ResponseEntity.ok(ApiResponse.success("菜单权限分配成功"));
    }
}