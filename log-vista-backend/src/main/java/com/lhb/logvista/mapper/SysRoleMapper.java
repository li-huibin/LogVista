package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.SysRole;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface SysRoleMapper {
    List<SysRole> selectAll();
    
    SysRole selectById(Long id);
    
    SysRole selectByCode(String code);
    
    int insert(SysRole role);
    
    int update(SysRole role);
    
    int deleteById(Long id);
    
    List<SysRole> selectByUserId(Long userId);
}