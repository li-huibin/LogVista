package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.SysMenu;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface SysMenuMapper {
    List<SysMenu> selectAll();
    
    SysMenu selectById(Long id);
    
    List<SysMenu> selectByParentId(Long parentId);
    
    List<SysMenu> selectByRoleId(Long roleId);
    
    int insert(SysMenu menu);
    
    int update(SysMenu menu);
    
    int deleteById(Long id);
    
    int deleteByParentId(Long parentId);
    
    List<SysMenu> selectByUserId(Long userId);
}