package com.lhb.logvista.service;

import com.lhb.logvista.entity.SystemSetting;
import com.lhb.logvista.mapper.SystemSettingMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SystemSettingService {

    private final SystemSettingMapper systemSettingMapper;

    public Map<String, Object> getSettingsByCategory(String category) {
        List<SystemSetting> settings = systemSettingMapper.selectByCategory(category);
        return settings.stream()
                .collect(Collectors.toMap(SystemSetting::getSettingKey, 
                        s -> parseValue(s.getSettingValue())));
    }

    public Map<String, Map<String, Object>> getAllSettings() {
        List<SystemSetting> settings = systemSettingMapper.selectAll();
        return settings.stream()
                .collect(Collectors.groupingBy(SystemSetting::getCategory,
                        Collectors.toMap(SystemSetting::getSettingKey, 
                                s -> parseValue(s.getSettingValue()))));
    }

    @Transactional
    public void saveSettings(String category, Map<String, Object> settings) {
        for (Map.Entry<String, Object> entry : settings.entrySet()) {
            String key = entry.getKey();
            String value = String.valueOf(entry.getValue());
            systemSettingMapper.upsert(category, key, value);
        }
        log.info("Settings saved for category: {}", category);
    }

    @Transactional
    public void saveSetting(String category, String key, Object value) {
        systemSettingMapper.upsert(category, key, String.valueOf(value));
        log.info("Setting saved: {}.{} = {}", category, key, value);
    }

    public Object getSetting(String category, String key) {
        SystemSetting setting = systemSettingMapper.selectByCategoryAndKey(category, key);
        if (setting != null) {
            return parseValue(setting.getSettingValue());
        }
        return null;
    }

    private Object parseValue(String value) {
        if (value == null) return null;
        
        if (value.equalsIgnoreCase("true") || value.equalsIgnoreCase("false")) {
            return Boolean.parseBoolean(value);
        }
        
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            // ignore
        }
        
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException e) {
            // ignore
        }
        
        return value;
    }
}