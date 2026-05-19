package com.lhb.logvista.controller;

import com.lhb.logvista.dto.ApiResponse;
import com.lhb.logvista.dto.UserDTO;
import com.lhb.logvista.entity.SysRole;
import com.lhb.logvista.entity.User;
import com.lhb.logvista.service.SysRoleService;
import com.lhb.logvista.service.SysUserRoleService;
import com.lhb.logvista.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "用户管理", description = "用户查询、创建、更新、删除等接口")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SysRoleService sysRoleService;
    private final SysUserRoleService sysUserRoleService;

    @Operation(summary = "获取所有用户", description = "获取系统中所有用户列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
        List<UserDTO> users = userService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @Operation(summary = "根据ID获取用户", description = "根据用户ID获取用户详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> getUserById(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id) {
        UserDTO user = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @Operation(summary = "创建用户", description = "创建新用户")
    @PostMapping
    public ResponseEntity<ApiResponse<UserDTO>> createUser(
            @Parameter(description = "用户信息", required = true)
            @RequestBody User user) {
        UserDTO created = userService.createUser(user);
        return ResponseEntity.ok(ApiResponse.success("用户创建成功", created));
    }

    @Operation(summary = "更新用户", description = "根据ID更新用户信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> updateUser(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "用户信息", required = true)
            @RequestBody User user) {
        UserDTO updated = userService.updateUser(id, user);
        return ResponseEntity.ok(ApiResponse.success("用户更新成功", updated));
    }

    @Operation(summary = "删除用户", description = "根据ID删除用户")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteUser(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("用户删除成功"));
    }

    @Operation(summary = "更新用户状态", description = "更新用户状态（启用/禁用）")
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<String>> updateUserStatus(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "用户状态：ACTIVE/INACTIVE", required = true, example = "ACTIVE")
            @RequestParam String status) {
        userService.updateUserStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("用户状态更新成功"));
    }

    @Operation(summary = "获取用户角色", description = "获取用户已分配的角色列表")
    @GetMapping("/{id}/roles")
    public ResponseEntity<ApiResponse<List<SysRole>>> getUserRoles(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id) {
        List<SysRole> roles = sysRoleService.getAllRoles();
        return ResponseEntity.ok(ApiResponse.success(roles));
    }

    @Operation(summary = "分配角色", description = "为用户分配角色")
    @PostMapping("/{id}/roles")
    public ResponseEntity<ApiResponse<String>> assignRoles(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id,
            @RequestBody List<Long> roleIds) {
        sysUserRoleService.assignRoles(id, roleIds);
        return ResponseEntity.ok(ApiResponse.success("角色分配成功"));
    }

    @Operation(summary = "获取个人信息", description = "获取当前用户的个人信息")
    @GetMapping("/{id}/profile")
    public ResponseEntity<ApiResponse<UserDTO>> getUserProfile(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id) {
        UserDTO profile = userService.getUserProfile(id);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @Operation(summary = "更新个人信息", description = "更新当前用户的个人信息")
    @PutMapping("/{id}/profile")
    public ResponseEntity<ApiResponse<UserDTO>> updateUserProfile(
            @Parameter(description = "用户ID", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "个人信息", required = true)
            @RequestBody User user) {
        UserDTO updated = userService.updateUserProfile(id, user);
        return ResponseEntity.ok(ApiResponse.success("个人信息更新成功", updated));
    }
}