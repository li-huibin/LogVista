package com.lhb.logvista.service.impl;

import com.lhb.logvista.config.AlertConfig;
import com.lhb.logvista.entity.AlertRule;
import com.lhb.logvista.service.AlertGroupService;
import com.lhb.logvista.service.AlertNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailAlertService implements AlertNotificationService {

    private final AlertConfig alertConfig;
    private final JavaMailSender javaMailSender;
    private final AlertGroupService alertGroupService;

    @Override
    public void sendNotification(AlertRule rule, String message) {
        if (!alertConfig.getEmail().isEnabled()) {
            log.debug("Email notification is disabled");
            return;
        }

        try {
            String from = alertConfig.getEmail().getFrom();
            
            Long groupId = rule.getGroupId();
            List<String> emailAddresses;
            
            if (groupId != null) {
                emailAddresses = alertGroupService.getEmailAddressesByGroupId(groupId);
                if (emailAddresses.isEmpty()) {
                    log.warn("No email addresses found for alert group: {}", groupId);
                    return;
                }
            } else {
                log.warn("Alert rule {} has no associated alert group", rule.getName());
                return;
            }

            for (String email : emailAddresses) {
                try {
                    SimpleMailMessage mailMessage = new SimpleMailMessage();
                    mailMessage.setFrom(from);
                    mailMessage.setTo(email);
                    mailMessage.setSubject("【日志告警】" + rule.getName());
                    mailMessage.setText(message);

                    javaMailSender.send(mailMessage);

                    log.info("Email alert sent successfully to {}: rule={}", email, rule.getName());
                } catch (Exception e) {
                    log.error("Failed to send email alert to {}: {}", email, e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("Failed to send email alert: {}", e.getMessage());
        }
    }

    @Override
    public String getChannelType() {
        return "email";
    }
}