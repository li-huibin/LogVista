package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.AlertRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AlertRuleMapper {
    AlertRule selectById(Long id);

    List<AlertRule> selectAll();

    List<AlertRule> selectByEnabled(Boolean enabled);

    void insert(AlertRule alertRule);

    void update(AlertRule alertRule);

    void deleteById(Long id);

    void updateEnabled(@Param("id") Long id, @Param("enabled") Boolean enabled);

    void incrementTriggerCount(Long id);

    void updateLastTriggered(Long id);
}
