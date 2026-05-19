package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.AlertHistory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AlertHistoryMapper {
    AlertHistory selectById(Long id);

    List<AlertHistory> selectAll();

    List<AlertHistory> selectByRuleId(Long ruleId);

    List<AlertHistory> selectByResolved(@Param("resolved") Boolean resolved);

    void insert(AlertHistory alertHistory);

    void updateResolved(@Param("id") Long id, @Param("resolved") Boolean resolved, @Param("resolvedAt") java.time.LocalDateTime resolvedAt);

    void deleteById(Long id);
}
