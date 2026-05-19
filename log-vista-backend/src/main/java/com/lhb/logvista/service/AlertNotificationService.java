package com.lhb.logvista.service;

import com.lhb.logvista.entity.AlertRule;

public interface AlertNotificationService {

    void sendNotification(AlertRule rule, String message);

    String getChannelType();
}