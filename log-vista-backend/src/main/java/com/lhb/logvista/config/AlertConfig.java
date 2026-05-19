package com.lhb.logvista.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "alert")
public class AlertConfig {

    private Monitor monitor = new Monitor();
    private Email email = new Email();
    private Webhook webhook = new Webhook();
    private Sms sms = new Sms();

    @Data
    public static class Monitor {
        private boolean enabled = true;
        private long interval = 10000;
    }

    @Data
    public static class Email {
        private boolean enabled = true;
        private String from;
    }

    @Data
    public static class Webhook {
        private boolean enabled = true;
        private String url;
        private int timeout = 5000;
    }

    @Data
    public static class Sms {
        private boolean enabled = true;
        private String apiUrl;
        private String apiKey;
        private String apiSecret;
    }
}