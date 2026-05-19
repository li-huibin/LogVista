package com.lhb.logvista.service.impl;

import com.lhb.logvista.config.AlertConfig;
import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.service.AlertNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class SmsAlertService implements AlertNotificationService {

    private final AlertConfig alertConfig;
    private final RestTemplate restTemplate;

    @Override
    public void sendNotification(AlertRule rule, String message) {
        if (!alertConfig.getSms().isEnabled()) {
            log.debug("SMS notification is disabled");
            return;
        }

        String apiUrl = alertConfig.getSms().getApiUrl();
        String apiKey = alertConfig.getSms().getApiKey();
        String apiSecret = alertConfig.getSms().getApiSecret();

        if (apiUrl == null || apiUrl.isEmpty()) {
            log.warn("SMS API URL is not configured");
            return;
        }

        if (apiKey == null || apiKey.isEmpty()) {
            log.warn("SMS API Key is not configured");
            return;
        }

        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("apiKey", apiKey);
            payload.put("apiSecret", apiSecret);
            payload.put("ruleId", rule.getId());
            payload.put("ruleName", rule.getName());
            payload.put("severity", rule.getSeverity());
            payload.put("message", message);
            payload.put("timestamp", LocalDateTime.now().toString());

            ResponseEntity<String> response = restTemplate.postForEntity(apiUrl, payload, String.class);

            log.info("SMS alert sent successfully: rule={}, status={}", rule.getName(), response.getStatusCode());

        } catch (Exception e) {
            log.error("Failed to send SMS alert: {}", e.getMessage());
        }
    }

    @Override
    public String getChannelType() {
        return "sms";
    }
}