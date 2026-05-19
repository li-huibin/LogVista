package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.SystemSetting;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemSettingMapper {
    void insert(SystemSetting setting);

    void update(SystemSetting setting);

    void deleteById(Long id);

    SystemSetting selectById(Long id);

    SystemSetting selectByCategoryAndKey(@Param("category") String category, @Param("settingKey") String settingKey);

    List<SystemSetting> selectByCategory(String category);

    List<SystemSetting> selectAll();

    void upsert(@Param("category") String category, @Param("settingKey") String settingKey, @Param("settingValue") String settingValue);

    String getSettingValue(@Param("category") String category, @Param("settingKey") String settingKey);
}