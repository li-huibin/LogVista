package com.lhb.logvista.service;

import com.lhb.logvista.entity.SysRole;
import com.lhb.logvista.entity.SysRoleMenu;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.SysRoleMapper;
import com.lhb.logvista.mapper.SysRoleMenuMapper;
import com.lhb.logvista.mapper.SysUserRoleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SysRoleService {
    private final SysRoleMapper sysRoleMapper;
    private final SysRoleMenuMapper sysRoleMenuMapper;
    private final SysUserRoleMapper sysUserRoleMapper;

    public List<SysRole> getAllRoles() {
        return sysRoleMapper.selectAll();
    }

    public SysRole getRoleById(Long id) {
        return sysRoleMapper.selectById(id);
    }

    public SysRole getRoleByCode(String code) {
        return sysRoleMapper.selectByCode(code);
    }

    public List<SysRole> getRolesByUserId(Long userId) {
        return sysRoleMapper.selectByUserId(userId);
    }

    @Transactional
    public SysRole createRole(SysRole role) {
        SysRole existing = sysRoleMapper.selectByCode(role.getCode());
        if (existing != null) {
            throw new BusinessException(400, "角色编码已存在");
        }
        sysRoleMapper.insert(role);
        log.info("角色创建成功: {}", role.getName());
        return role;
    }

    @Transactional
    public SysRole updateRole(SysRole role) {
        SysRole existing = sysRoleMapper.selectById(role.getId());
        if (existing == null) {
            throw new BusinessException(404, "角色不存在");
        }
        sysRoleMapper.update(role);
        log.info("角色更新成功: {}", role.getName());
        return role;
    }

    @Transactional
    public void deleteRole(Long id) {
        SysRole role = sysRoleMapper.selectById(id);
        if (role == null) {
            throw new BusinessException(404, "角色不存在");
        }
        sysRoleMenuMapper.deleteByRoleId(id);
        sysRoleMapper.deleteById(id);
        log.info("角色删除成功: {}", id);
    }

    @Transactional
    public void assignMenus(Long roleId, List<Long> menuIds) {
        sysRoleMenuMapper.deleteByRoleId(roleId);
        
        if (menuIds != null && !menuIds.isEmpty()) {
            List<SysRoleMenu> roleMenus = new ArrayList<>();
            for (Long menuId : menuIds) {
                roleMenus.add(SysRoleMenu.builder()
                        .roleId(roleId)
                        .menuId(menuId)
                        .build());
            }
            sysRoleMenuMapper.batchInsert(roleMenus);
        }
        log.info("角色菜单分配成功: roleId={}, menuCount={}", roleId, menuIds != null ? menuIds.size() : 0);
    }
}