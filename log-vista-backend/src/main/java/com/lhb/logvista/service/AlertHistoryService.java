package com.lhb.logvista.service;

import com.lhb.logvista.entity.AlertHistory;
import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.AlertHistoryMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertHistoryService {

    private final AlertHistoryMapper alertHistoryMapper;
    private final AlertRuleService alertRuleService;

    public List<AlertHistory> getAllHistory() {
        return alertHistoryMapper.selectAll();
    }

    public List<AlertHistory> getHistoryByRuleId(Long ruleId) {
        return alertHistoryMapper.selectByRuleId(ruleId);
    }

    public List<AlertHistory> getHistoryByResolved(Boolean resolved) {
        return alertHistoryMapper.selectByResolved(resolved);
    }

    public List<AlertHistory> getActiveAlerts() {
        return alertHistoryMapper.selectByResolved(false);
    }

    @Transactional
    public AlertHistory createAlert(Long ruleId, String message, String source) {
        AlertRule rule = alertRuleService.getRuleById(ruleId);

        AlertHistory history = AlertHistory.builder()
                .ruleId(ruleId)
                .severity(rule.getSeverity())
                .message(message)
                .source(source)
                .occurredAt(LocalDateTime.now())
                .resolved(false)
                .createdAt(LocalDateTime.now())
                .build();

        alertHistoryMapper.insert(history);
        log.info("告警触发成功: ruleId={}", ruleId);

        return history;
    }

    @Transactional
    public void resolveAlert(Long id) {
        AlertHistory history = alertHistoryMapper.selectById(id);
        if (history == null) {
            throw new BusinessException(404, "告警记录不存在");
        }

        alertHistoryMapper.updateResolved(id, true, LocalDateTime.now());
        log.info("告警已解决: id={}", id);
    }

    @Transactional
    public void deleteAlert(Long id) {
        AlertHistory history = alertHistoryMapper.selectById(id);
        if (history == null) {
            throw new BusinessException(404, "告警记录不存在");
        }

        alertHistoryMapper.deleteById(id);
        log.info("告警记录删除成功: id={}", id);
    }

    @Transactional
    public void resolveAlerts(List<Long> ids) {
        for (Long id : ids) {
            AlertHistory history = alertHistoryMapper.selectById(id);
            if (history != null && !history.getResolved()) {
                alertHistoryMapper.updateResolved(id, true, LocalDateTime.now());
                log.info("告警已解决: id={}", id);
            }
        }
    }
}