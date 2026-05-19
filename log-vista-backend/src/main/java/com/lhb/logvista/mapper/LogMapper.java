package com.lhb.logvista.mapper;

import com.lhb.logvista.dto.DashboardStatsDTO;
import com.lhb.logvista.entity.Log;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Map;

@Mapper
public interface LogMapper {
    void insert(Log log);

    void batchInsert(@Param("logs") List<Log> logs);

    Log selectById(Long id);

    List<Log> selectByTraceId(String traceId);

    List<Log> selectByCondition(
            @Param("search") String search,
            @Param("severity") String severity,
            @Param("service") String service,
            @Param("startTime") Date startTime,
            @Param("endTime") Date endTime,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit
    );

    Long countByCondition(
            @Param("search") String search,
            @Param("severity") String severity,
            @Param("service") String service,
            @Param("startTime") Date startTime,
            @Param("endTime") Date endTime
    );

    Long countTotalLogs(@Param("startTime") LocalDateTime startTime);

    Long countBySeverity(@Param("severity") String severity, @Param("startTime") LocalDateTime startTime);

    DashboardStatsDTO getDashboardStats(@Param("startTime") LocalDateTime startTime);

    List<Map<String, Object>> getSourceDistribution(@Param("startTime") LocalDateTime startTime);

    List<Map<String, Object>> getLogTrendByHour(@Param("startTime") LocalDateTime startTime);

    List<Map<String, Object>> getLogTrendByDay(@Param("startTime") LocalDateTime startTime);

    List<Map<String, Object>> getErrorTrendByHour(@Param("startTime") LocalDateTime startTime);

    List<Map<String, Object>> getErrorTrendByDay(@Param("startTime") LocalDateTime startTime);

    void deleteById(Long id);

    void deleteByTimeBefore(@Param("time") LocalDateTime time);

    Long countByConditionWithTimeRange(
            @Param("pattern") String pattern,
            @Param("severity") String severity,
            @Param("service") String service,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );
}
