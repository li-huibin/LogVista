package com.lhb.logvista.service;

import com.lhb.logvista.entity.SysMenu;
import com.lhb.logvista.entity.SysRole;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.SysMenuMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SysMenuService {
    private final SysMenuMapper sysMenuMapper;
    private final SysRoleService sysRoleService;

    public List<SysMenu> getAllMenus() {
        return sysMenuMapper.selectAll();
    }

    public SysMenu getMenuById(Long id) {
        return sysMenuMapper.selectById(id);
    }

    public List<SysMenu> getMenusByParentId(Long parentId) {
        return sysMenuMapper.selectByParentId(parentId);
    }

    public List<SysMenu> getMenusByRoleId(Long roleId) {
        return sysMenuMapper.selectByRoleId(roleId);
    }

    public List<SysMenu> getMenusByUserId(Long userId) {
        List<SysRole> roles = sysRoleService.getRolesByUserId(userId);
        boolean isSuperAdmin = roles.stream()
                .anyMatch(role -> "SUPER_ADMIN".equals(role.getCode()));
        
        if (isSuperAdmin) {
            return sysMenuMapper.selectAll();
        }
        
        return sysMenuMapper.selectByUserId(userId);
    }

    @Transactional
    public SysMenu createMenu(SysMenu menu) {
        if (menu.getParentId() != null && menu.getParentId() > 0) {
            SysMenu parent = sysMenuMapper.selectById(menu.getParentId());
            if (parent == null) {
                throw new BusinessException(400, "父菜单不存在");
            }
        }
        sysMenuMapper.insert(menu);
        log.info("菜单创建成功: {}", menu.getName());
        return menu;
    }

    @Transactional
    public SysMenu updateMenu(SysMenu menu) {
        SysMenu existing = sysMenuMapper.selectById(menu.getId());
        if (existing == null) {
            throw new BusinessException(404, "菜单不存在");
        }
        sysMenuMapper.update(menu);
        log.info("菜单更新成功: {}", menu.getName());
        return menu;
    }

    @Transactional
    public void deleteMenu(Long id) {
        SysMenu menu = sysMenuMapper.selectById(id);
        if (menu == null) {
            throw new BusinessException(404, "菜单不存在");
        }
        sysMenuMapper.deleteByParentId(id);
        sysMenuMapper.deleteById(id);
        log.info("菜单删除成功: {}", id);
    }
}