package com.lhb.logvista.service;

import com.lhb.logvista.entity.SysUserRole;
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
public class SysUserRoleService {
    private final SysUserRoleMapper sysUserRoleMapper;

    public List<SysUserRole> getUserRoles(Long userId) {
        return sysUserRoleMapper.selectByUserId(userId);
    }

    @Transactional
    public void assignRoles(Long userId, List<Long> roleIds) {
        sysUserRoleMapper.deleteByUserId(userId);
        
        if (roleIds != null && !roleIds.isEmpty()) {
            List<SysUserRole> userRoles = new ArrayList<>();
            for (Long roleId : roleIds) {
                userRoles.add(SysUserRole.builder()
                        .userId(userId)
                        .roleId(roleId)
                        .build());
            }
            sysUserRoleMapper.batchInsert(userRoles);
        }
        log.info("用户角色分配成功: userId={}, roleCount={}", userId, roleIds != null ? roleIds.size() : 0);
    }
}