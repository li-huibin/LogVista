package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.SysRoleMenu;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SysRoleMenuMapper {
    List<SysRoleMenu> selectByRoleId(Long roleId);
    
    int insert(SysRoleMenu roleMenu);
    
    int deleteByRoleId(Long roleId);
    
    int deleteByRoleIdAndMenuIds(@Param("roleId") Long roleId, @Param("menuIds") List<Long> menuIds);
    
    int batchInsert(@Param("list") List<SysRoleMenu> list);
}