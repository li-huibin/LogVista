package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.SysUserRole;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SysUserRoleMapper {
    List<SysUserRole> selectByUserId(Long userId);
    
    int insert(SysUserRole userRole);
    
    int deleteByUserId(Long userId);
    
    int deleteByUserIdAndRoleIds(@Param("userId") Long userId, @Param("roleIds") List<Long> roleIds);
    
    int batchInsert(@Param("list") List<SysUserRole> list);
}