package com.lhb.logvista.service;

import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.AlertRuleMapper;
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
public class AlertRuleService {

    private final AlertRuleMapper alertRuleMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String ALERT_RULE_CACHE_PREFIX = "alert:rule:";
    private static final long CACHE_EXPIRE_TIME = 10;

    public List<AlertRule> getAllRules() {
        return alertRuleMapper.selectAll();
    }

    public AlertRule getRuleById(Long id) {
        String cacheKey = ALERT_RULE_CACHE_PREFIX + id;
        Object cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return (AlertRule) cached;
        }

        AlertRule rule = alertRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException(404, "告警规则不存在");
        }

        redisTemplate.opsForValue().set(cacheKey, rule, CACHE_EXPIRE_TIME, TimeUnit.MINUTES);
        return rule;
    }

    public List<AlertRule> getEnabledRules() {
        return alertRuleMapper.selectByEnabled(true);
    }

    @Transactional
    public AlertRule createRule(AlertRule rule) {
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        alertRuleMapper.insert(rule);
        log.info("告警规则创建成功: name={}", rule.getName());

        return rule;
    }

    @Transactional
    public AlertRule updateRule(Long id, AlertRule rule) {
        AlertRule existing = alertRuleMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "告警规则不存在");
        }

        existing.setName(rule.getName());
        existing.setSeverity(rule.getSeverity());
        existing.setPattern(rule.getPattern());
        existing.setThreshold(rule.getThreshold());
        existing.setTimeWindow(rule.getTimeWindow());
        existing.setEnabled(rule.getEnabled());
        existing.setNotificationChannels(rule.getNotificationChannels());
        existing.setGroupId(rule.getGroupId());
        existing.setDescription(rule.getDescription());
        existing.setUpdatedAt(LocalDateTime.now());

        alertRuleMapper.update(existing);
        redisTemplate.delete(ALERT_RULE_CACHE_PREFIX + id);
        log.info("告警规则更新成功: id={}", id);

        return existing;
    }

    @Transactional
    public void deleteRule(Long id) {
        AlertRule rule = alertRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException(404, "告警规则不存在");
        }

        alertRuleMapper.deleteById(id);
        redisTemplate.delete(ALERT_RULE_CACHE_PREFIX + id);
        log.info("告警规则删除成功: id={}", id);
    }

    @Transactional
    public void toggleRule(Long id) {
        AlertRule rule = alertRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException(404, "告警规则不存在");
        }

        boolean newStatus = !rule.getEnabled();
        alertRuleMapper.updateEnabled(id, newStatus);
        redisTemplate.delete(ALERT_RULE_CACHE_PREFIX + id);
        log.info("告警规则状态更新成功: id={}, enabled={}", id, newStatus);
    }
}