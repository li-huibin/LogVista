package com.lhb.logvista.service.impl;

import com.lhb.logvista.config.AlertConfig;
import com.lhb.logvista.config.AlertMonitorConfig;
import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.mapper.LogMapper;
import com.lhb.logvista.service.AlertHistoryService;
import com.lhb.logvista.service.AlertNotificationService;
import com.lhb.logvista.service.AlertRuleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;

import java.time.Duration;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executor;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AlertMonitorService {

    private final AlertConfig alertConfig;
    private final AlertMonitorConfig monitorConfig;
    private final AlertRuleService alertRuleService;
    private final AlertHistoryService alertHistoryService;
    private final LogMapper logMapper;
    private final Map<String, AlertNotificationService> notificationServiceMap;
    private final RedisTemplate<String, Object> redisTemplate;
    private final Executor alertMonitorExecutor;

    private static final String ALERT_TRIGGER_PREFIX = "alert:trigger:";
    private static final String ALERT_RULE_LAST_CHECK_PREFIX = "alert:rule:lastCheck:";
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public AlertMonitorService(AlertConfig alertConfig,
                               AlertMonitorConfig monitorConfig,
                               AlertRuleService alertRuleService,
                               AlertHistoryService alertHistoryService,
                               LogMapper logMapper,
                               List<AlertNotificationService> notificationServices,
                               RedisTemplate<String, Object> redisTemplate,
                               Executor alertMonitorExecutor) {
        this.alertConfig = alertConfig;
        this.monitorConfig = monitorConfig;
        this.alertRuleService = alertRuleService;
        this.alertHistoryService = alertHistoryService;
        this.logMapper = logMapper;
        this.notificationServiceMap = notificationServices.stream()
                .collect(Collectors.toMap(AlertNotificationService::getChannelType, s -> s));
        this.redisTemplate = redisTemplate;
        this.alertMonitorExecutor = alertMonitorExecutor;
    }

    @PostConstruct
    public void init() {
        log.info("Alert Monitor Service initialized. Enabled: {}, Interval: {}ms",
                monitorConfig.isEnabled(), monitorConfig.getInterval());
    }

    @Scheduled(fixedDelayString = "${alert.monitor.interval:1000}")
    public void monitorAlerts() {
        if (!monitorConfig.isEnabled()) {
            log.debug("Alert monitoring is disabled");
            return;
        }
        log.info("AlertMonitorServiceImpl...");

        try {
            List<AlertRule> enabledRules = alertRuleService.getEnabledRules();
            
            if (enabledRules.isEmpty()) {
                log.debug("No enabled alert rules found");
                return;
            }

            log.debug("Checking {} enabled alert rules", enabledRules.size());
            
            for (AlertRule rule : enabledRules) {
                checkRuleAsync(rule);
            }
        } catch (Exception e) {
            log.error("Error during alert monitoring: {}", e.getMessage(), e);
        }
    }

    private void checkRuleAsync(AlertRule rule) {
        alertMonitorExecutor.execute(() -> {
            try {
                checkRule(rule);
            } catch (Exception e) {
                log.error("Error checking alert rule {}: {}", rule.getName(), e.getMessage(), e);
            }
        });
    }

    private void checkRule(AlertRule rule) {
        // 防抖机制：检查该规则是否在最近半个时间窗口内已经执行过检查，避免高频重复计算
        String lastCheckKey = ALERT_RULE_LAST_CHECK_PREFIX + rule.getId();
        Object lastCheckObj = redisTemplate.opsForValue().get(lastCheckKey);

        if (lastCheckObj != null) {
            try {
                LocalDateTime lastCheck = LocalDateTime.parse((String) lastCheckObj, FORMATTER);
                // 计算允许的最小检查时间点：当前时间减去半个时间窗口
                long halfWindowMillis = (long) rule.getTimeWindow() * 30 * 1000;
                LocalDateTime minCheckTime = LocalDateTime.now().minus(Duration.ofMillis(halfWindowMillis));
                
                if (lastCheck.isAfter(minCheckTime)) {
                    log.debug("Rule {} checked recently (last: {}), skipping to prevent high frequency checks", 
                            rule.getName(), lastCheck.format(FORMATTER));
                    return;
                }
            } catch (Exception e) {
                log.warn("Failed to parse last check time for rule {}: {}, will proceed with check", 
                        rule.getName(), e.getMessage());
            }
        }

        redisTemplate.opsForValue().set(lastCheckKey, LocalDateTime.now().format(FORMATTER),
                rule.getTimeWindow() * 60, java.util.concurrent.TimeUnit.SECONDS);

        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusMinutes(rule.getTimeWindow());

        Long count = logMapper.countByConditionWithTimeRange(
                rule.getPattern(),
                null,
                null,
                startTime,
                endTime
        );

        if (count >= rule.getThreshold()) {
            triggerAlert(rule, count, startTime, endTime);
        } else {
            log.info("count = {}", count);
        }
    }

    private void triggerAlert(AlertRule rule, Long count, LocalDateTime startTime, LocalDateTime endTime) {
        String triggerKey = ALERT_TRIGGER_PREFIX + rule.getId();
        Boolean isTriggering = (Boolean) redisTemplate.opsForValue().get(triggerKey);
        
        if (Boolean.TRUE.equals(isTriggering)) {
            log.debug("Alert rule {} is already triggering, skipping duplicate", rule.getName());
            return;
        }

        redisTemplate.opsForValue().set(triggerKey, true, rule.getTimeWindow() * 60, java.util.concurrent.TimeUnit.SECONDS);

        try {
            String message = String.format("告警触发：规则[%s]在%d分钟内检测到%d条匹配日志，超过阈值%d\n时间范围：%s ~ %s",
                    rule.getName(), rule.getTimeWindow(), count, rule.getThreshold(),
                    startTime.format(FORMATTER), endTime.format(FORMATTER));

            alertHistoryService.createAlert(rule.getId(), message, "system");

            String channels = rule.getNotificationChannels();
            if (channels != null && !channels.isEmpty()) {
                String[] channelArray = channels.split(",");
                for (String channel : channelArray) {
                    String channelType = channel.trim().toLowerCase();
                    AlertNotificationService service = notificationServiceMap.get(channelType);
                    if (service != null) {
                        sendNotificationAsync(service, rule, message);
                    } else {
                        log.warn("Unknown notification channel: {} for rule {}", channelType, rule.getName());
                    }
                }
            }

            log.info("Alert triggered: {}", message);
        } finally {
            redisTemplate.delete(triggerKey);
        }
    }

    private void sendNotificationAsync(AlertNotificationService service, AlertRule rule, String message) {
        alertMonitorExecutor.execute(() -> {
            try {
                service.sendNotification(rule, message);
            } catch (Exception e) {
                log.error("Failed to send notification via {} for rule {}: {}",
                        service.getChannelType(), rule.getName(), e.getMessage(), e);
            }
        });
    }

    public void triggerAlertManual(Long ruleId, String message) {
        AlertRule rule = alertRuleService.getRuleById(ruleId);
        alertHistoryService.createAlert(ruleId, "[手动触发] " + message, "manual");

        String channels = rule.getNotificationChannels();
        if (channels != null && !channels.isEmpty()) {
            String[] channelArray = channels.split(",");
            for (String channel : channelArray) {
                String channelType = channel.trim().toLowerCase();
                AlertNotificationService service = notificationServiceMap.get(channelType);
                if (service != null) {
                    sendNotificationAsync(service, rule, "[手动触发] " + message);
                }
            }
        }

        log.info("Manual alert triggered: ruleId={}, message={}", ruleId, message);
    }
}