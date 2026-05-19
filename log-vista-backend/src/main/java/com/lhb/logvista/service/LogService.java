package com.lhb.logvista.service;

import com.lhb.logvista.dto.DashboardStatsDTO;
import com.lhb.logvista.dto.DashboardStatsResponse;
import com.lhb.logvista.dto.LogDetailResponse;
import com.lhb.logvista.dto.LogQueryRequest;
import com.lhb.logvista.dto.PageResponse;
import com.lhb.logvista.entity.Log;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.LogMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogService {

    private final LogMapper logMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String LOG_DETAIL_CACHE_PREFIX = "log:detail:";
    private static final String LOG_STATS_CACHE_PREFIX = "log:stats:";
    private static final long CACHE_EXPIRE_TIME = 5;

    @Transactional
    public void saveLog(Log logEntity) {
        logEntity.setCreatedAt(new Date());
        logMapper.insert(logEntity);
        log.info("日志保存成功: traceId={}", logEntity.getTraceId());
    }

    @Transactional
    public void batchSaveLogs(List<Log> logs) {
        logs.forEach(logEntity -> {
            logEntity.setCreatedAt(new Date());
        });
        logMapper.batchInsert(logs);
        log.info("批量保存日志成功: count={}", logs.size());
    }

    public LogDetailResponse getLogById(Long id) {
        String cacheKey = LOG_DETAIL_CACHE_PREFIX + id;
        Object cached = null;
        try {
            cached = redisTemplate.opsForValue().get(cacheKey);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache lookup: {}", e.getMessage());
        }
        if (cached != null) {
            return (LogDetailResponse) cached;
        }

        Log logEntity = logMapper.selectById(id);
        if (logEntity == null) {
            throw new BusinessException(404, "日志不存在");
        }

        LogDetailResponse response = convertToDetailResponse(logEntity);
        try {
            redisTemplate.opsForValue().set(cacheKey, response, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache set: {}", e.getMessage());
        }
        return response;
    }

    public List<Log> getLogsByTraceId(String traceId) {
        return logMapper.selectByTraceId(traceId);
    }

    public PageResponse<Log> queryLogs(LogQueryRequest request) {
        Integer page = request.getPage() != null ? request.getPage() : 0;
        Integer size = request.getSize() != null ? request.getSize() : 20;
        Integer offset = page * size;

        Long total = logMapper.countByCondition(
                request.getSearch(),
                request.getSeverity(),
                request.getService(),
                request.getStartTime(),
                request.getEndTime()
        );

        List<Log> logs = logMapper.selectByCondition(
                request.getSearch(),
                request.getSeverity(),
                request.getService(),
                request.getStartTime(),
                request.getEndTime(),
                offset,
                size
        );

        return PageResponse.<Log>builder()
                .content(logs)
                .totalElements(total)
                .totalPages((int) Math.ceil((double) total / size))
                .currentPage(page)
                .pageSize(size)
                .build();
    }

    @Transactional
    public void deleteLog(Long id) {
        Log logEntity = logMapper.selectById(id);
        if (logEntity == null) {
            throw new BusinessException(404, "日志不存在");
        }
        logMapper.deleteById(id);
        try {
            redisTemplate.delete(LOG_DETAIL_CACHE_PREFIX + id);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache delete: {}", e.getMessage());
        }
        log.info("日志删除成功: id={}", id);
    }

    @Transactional
    public void deleteLogsByTimeBefore(LocalDateTime time) {
        logMapper.deleteByTimeBefore(time);
        log.info("删除指定时间之前的日志: time={}", time);
    }

    public Long getTotalLogs(LocalDateTime startTime) {
        String cacheKey = LOG_STATS_CACHE_PREFIX + "total:" + startTime.toString();
        Object cached = null;
        try {
            cached = redisTemplate.opsForValue().get(cacheKey);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache lookup: {}", e.getMessage());
        }
        if (cached != null) {
            return (Long) cached;
        }

        Long total = logMapper.countTotalLogs(startTime);
        try {
            redisTemplate.opsForValue().set(cacheKey, total, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache set: {}", e.getMessage());
        }
        return total;
    }

    public Long getCountBySeverity(String severity, LocalDateTime startTime) {
        String cacheKey = LOG_STATS_CACHE_PREFIX + severity.toLowerCase() + ":" + startTime.toString();
        Object cached = null;
        try {
            cached = redisTemplate.opsForValue().get(cacheKey);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache lookup: {}", e.getMessage());
        }
        if (cached != null) {
            return (Long) cached;
        }

        Long count = logMapper.countBySeverity(severity, startTime);
        try {
            redisTemplate.opsForValue().set(cacheKey, count, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache set: {}", e.getMessage());
        }
        return count;
    }

    public DashboardStatsDTO getDashboardStats(LocalDateTime startTime) {
        String cacheKey = LOG_STATS_CACHE_PREFIX + "dashboard:" + getHourKey(startTime);
        Object cached = null;
        try {
            cached = redisTemplate.opsForValue().get(cacheKey);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache lookup: {}", e.getMessage());
        }
        if (cached != null) {
            return (DashboardStatsDTO) cached;
        }

        DashboardStatsDTO stats = logMapper.getDashboardStats(startTime);
        if (stats == null) {
            stats = DashboardStatsDTO.builder()
                    .totalLogs(0L)
                    .errorCount(0L)
                    .warnCount(0L)
                    .infoCount(0L)
                    .debugCount(0L)
                    .traceCount(0L)
                    .build();
        }

        try {
            redisTemplate.opsForValue().set(cacheKey, stats, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache set: {}", e.getMessage());
        }
        return stats;
    }

    private String getHourKey(LocalDateTime time) {
        return time.withMinute(0).withSecond(0).withNano(0).toString();
    }

    public List<DashboardStatsResponse.SourceDistribution> getSourceDistribution(LocalDateTime startTime) {
        String cacheKey = LOG_STATS_CACHE_PREFIX + "sourceDist:" + getHourKey(startTime);
        Object cached = null;
        try {
            cached = redisTemplate.opsForValue().get(cacheKey);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache lookup: {}", e.getMessage());
        }
        if (cached != null) {
            return (List<DashboardStatsResponse.SourceDistribution>) cached;
        }

        List<Map<String, Object>> rawResult = logMapper.getSourceDistribution(startTime);
        List<DashboardStatsResponse.SourceDistribution> result = rawResult.stream()
                .map(map -> DashboardStatsResponse.SourceDistribution.builder()
                        .source((String) map.get("service"))
                        .count(((Number) map.get("count")).longValue())
                        .build())
                .collect(java.util.stream.Collectors.toList());

        try {
            redisTemplate.opsForValue().set(cacheKey, result, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis connection failed, skipping cache set: {}", e.getMessage());
        }
        return result;
    }

    public List<Map<String, Object>> getLogTrend(LocalDateTime startTime, Integer hours) {
        if (hours <= 24) {
            return logMapper.getLogTrendByHour(startTime);
        } else {
            return logMapper.getLogTrendByDay(startTime);
        }
    }

    public List<Map<String, Object>> getErrorTrend(LocalDateTime startTime, Integer hours) {
        if (hours <= 24) {
            return logMapper.getErrorTrendByHour(startTime);
        } else {
            return logMapper.getErrorTrendByDay(startTime);
        }
    }

    private LogDetailResponse convertToDetailResponse(Log logEntity) {
        return LogDetailResponse.builder()
                .id(logEntity.getId())
                .traceId(logEntity.getTraceId())
                .spanId(logEntity.getSpanId())
                .severity(logEntity.getSeverity())
                .source(logEntity.getSource())
                .service(logEntity.getService())
                .host(logEntity.getHost())
                .message(logEntity.getMessage())
                .userId(logEntity.getUserId())
                .duration(logEntity.getDuration())
                .statusCode(logEntity.getStatusCode())
                .method(logEntity.getMethod())
                .path(logEntity.getPath())
                .userAgent(logEntity.getUserAgent())
                .ip(logEntity.getIp())
                .threadName(logEntity.getThreadName())
                .className(logEntity.getClassName())
                .timestamp(logEntity.getTimestamp())
                .build();
    }
}
