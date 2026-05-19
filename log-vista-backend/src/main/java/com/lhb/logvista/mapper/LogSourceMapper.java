package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.LogSource;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface LogSourceMapper {
    LogSource selectById(Long id);

    List<LogSource> selectAll();

    List<LogSource> selectByStatus(String status);

    void insert(LogSource logSource);

    void update(LogSource logSource);

    void deleteById(Long id);

    void updateStatus(@Param("id") Long id, @Param("status") String status);

    void updateLastReceived(@Param("id") Long id, @Param("lastReceived") java.time.LocalDateTime lastReceived);

    void incrementLogCount(Long id);
}
