package com.lhb.logvista.service;

import com.lhb.logvista.entity.LogSource;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.LogSourceMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogSourceService {

    private final LogSourceMapper logSourceMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String LOG_SOURCE_CACHE_PREFIX = "log:source:";
    private static final long CACHE_EXPIRE_TIME = 5;

    public List<LogSource> getAllSources() {
        List<LogSource> allSources = logSourceMapper.selectAll();
        return allSources.stream()
                .collect(java.util.stream.Collectors.toMap(
                        LogSource::getName,
                        source -> source,
                        (existing, replacement) -> existing
                ))
                .values()
                .stream()
                .collect(java.util.stream.Collectors.toList());
    }

    public LogSource getSourceById(Long id) {
        String cacheKey = LOG_SOURCE_CACHE_PREFIX + id;
        Object cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return (LogSource) cached;
        }

        LogSource source = logSourceMapper.selectById(id);
        if (source == null) {
            throw new BusinessException(404, "日志源不存在");
        }

        redisTemplate.opsForValue().set(cacheKey, source, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        return source;
    }

    public List<LogSource> getActiveSources() {
        return logSourceMapper.selectByStatus("ACTIVE");
    }

    @Transactional
    public LogSource createSource(LogSource source) {
        source.setStatus("ACTIVE");
        source.setCreatedAt(LocalDateTime.now());
        source.setUpdatedAt(LocalDateTime.now());

        logSourceMapper.insert(source);
        log.info("日志源创建成功: name={}", source.getName());

        return source;
    }

    @Transactional
    public LogSource updateSource(Long id, LogSource source) {
        LogSource existing = logSourceMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "日志源不存在");
        }

        existing.setName(source.getName());
        existing.setType(source.getType());
        existing.setHost(source.getHost());
        existing.setPort(source.getPort());
        existing.setPath(source.getPath());
        existing.setUsername(source.getUsername());
        existing.setPassword(source.getPassword());
        existing.setDescription(source.getDescription());
        existing.setUpdatedAt(LocalDateTime.now());

        logSourceMapper.update(existing);
        redisTemplate.delete(LOG_SOURCE_CACHE_PREFIX + id);
        log.info("日志源更新成功: id={}", id);

        return existing;
    }

    @Transactional
    public void deleteSource(Long id) {
        LogSource source = logSourceMapper.selectById(id);
        if (source == null) {
            throw new BusinessException(404, "日志源不存在");
        }

        logSourceMapper.deleteById(id);
        redisTemplate.delete(LOG_SOURCE_CACHE_PREFIX + id);
        log.info("日志源删除成功: id={}", id);
    }

    @Transactional
    public void toggleSource(Long id) {
        LogSource source = logSourceMapper.selectById(id);
        if (source == null) {
            throw new BusinessException(404, "日志源不存在");
        }

        String newStatus = "ACTIVE".equals(source.getStatus()) ? "INACTIVE" : "ACTIVE";
        logSourceMapper.updateStatus(id, newStatus);
        redisTemplate.delete(LOG_SOURCE_CACHE_PREFIX + id);
        log.info("日志源状态更新成功: id={}, status={}", id, newStatus);
    }

    public Integer getActiveSourceCount() {
        return getActiveSources().size();
    }
}