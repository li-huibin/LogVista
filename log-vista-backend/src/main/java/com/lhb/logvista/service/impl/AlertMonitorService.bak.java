//package com.lhb.logvista.service.impl;
//
//import com.lhb.logvista.config.AlertConfig;
//import com.lhb.logvista.entity.AlertRule;
//import com.lhb.logvista.mapper.LogMapper;
//import com.lhb.logvista.service.AlertHistoryService;
//import com.lhb.logvista.service.AlertNotificationService;
//import com.lhb.logvista.service.AlertRuleService;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.context.annotation.Primary;
//import org.springframework.scheduling.annotation.Scheduled;
//import org.springframework.stereotype.Service;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Map;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@Primary
//public class AlertMonitorService {
//
//    private final AlertConfig alertConfig;
//    private final AlertRuleService alertRuleService;
//    private final AlertHistoryService alertHistoryService;
//    private final LogMapper logMapper;
//    private final Map<String, AlertNotificationService> notificationServiceMap;
//
//    public AlertMonitorService(AlertConfig alertConfig,
//                               AlertRuleService alertRuleService,
//                               AlertHistoryService alertHistoryService,
//                               LogMapper logMapper,
//                               List<AlertNotificationService> notificationServices) {
//        this.alertConfig = alertConfig;
//        this.alertRuleService = alertRuleService;
//        this.alertHistoryService = alertHistoryService;
//        this.logMapper = logMapper;
//        this.notificationServiceMap = notificationServices.stream()
//                .collect(Collectors.toMap(AlertNotificationService::getChannelType, s -> s));
//    }
//
//    @Scheduled(fixedDelayString = "${alert.monitor.interval:1000}")
//    public void monitorAlerts() {
//        if (!alertConfig.getMonitor().isEnabled()) {
//            log.debug("Alert monitoring is disabled");
//            return;
//        }
//
//        try {
//            log.info("AlertMonitorService");
//            List<AlertRule> enabledRules = alertRuleService.getEnabledRules();
//
//            for (AlertRule rule : enabledRules) {
//                checkRule(rule);
//            }
//        } catch (Exception e) {
//            log.error("Error during alert monitoring: {}", e.getMessage());
//        }
//    }
//
//    private void checkRule(AlertRule rule) {
//        try {
//            LocalDateTime endTime = LocalDateTime.now();
//            LocalDateTime startTime = endTime.minusMinutes(rule.getTimeWindow());
//
//            Long count = logMapper.countByConditionWithTimeRange(
//                    rule.getPattern(),
//                    rule.getSeverity(),
//                    null,
//                    startTime,
//                    endTime
//            );
//
//            if (count >= rule.getThreshold()) {
//                triggerAlert(rule, count);
//            }
//        } catch (Exception e) {
//            log.error("Error checking alert rule {}: {}", rule.getName(), e.getMessage());
//        }
//    }
//
//    private void triggerAlert(AlertRule rule, Long count) {
//        String message = String.format("告警触发：规则[%s]在%d分钟内检测到%d条匹配日志，超过阈值%d",
//                rule.getName(), rule.getTimeWindow(), count, rule.getThreshold());
//
//        alertHistoryService.createAlert(rule.getId(), message, "system");
//
//        String channels = rule.getNotificationChannels();
//        if (channels != null && !channels.isEmpty()) {
//            String[] channelArray = channels.split(",");
//            for (String channel : channelArray) {
//                String channelType = channel.trim().toLowerCase();
//                AlertNotificationService service = notificationServiceMap.get(channelType);
//                if (service != null) {
//                    service.sendNotification(rule, message);
//                } else {
//                    log.warn("Unknown notification channel: {}", channelType);
//                }
//            }
//        }
//
//        log.info("Alert triggered: {}", message);
//    }
//
//    public void triggerAlertManual(Long ruleId, String message) {
//        AlertRule rule = alertRuleService.getRuleById(ruleId);
//        alertHistoryService.createAlert(ruleId, message, "manual");
//
//        String channels = rule.getNotificationChannels();
//        if (channels != null && !channels.isEmpty()) {
//            String[] channelArray = channels.split(",");
//            for (String channel : channelArray) {
//                String channelType = channel.trim().toLowerCase();
//                AlertNotificationService service = notificationServiceMap.get(channelType);
//                if (service != null) {
//                    service.sendNotification(rule, message);
//                }
//            }
//        }
//
//        log.info("Manual alert triggered: ruleId={}, message={}", ruleId, message);
//    }
//}