package com.lhb.logvista.service.impl;

import com.lhb.logvista.entity.AlertGroup;
import com.lhb.logvista.entity.AlertGroupEmail;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.AlertGroupMapper;
import com.lhb.logvista.service.AlertGroupService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertGroupServiceImpl implements AlertGroupService {

    private final AlertGroupMapper alertGroupMapper;

    @Override
    @Transactional
    public AlertGroup createGroup(String name, String description) {
        AlertGroup group = AlertGroup.builder()
                .name(name)
                .description(description)
                .status("ACTIVE")
                .build();
        alertGroupMapper.insert(group);
        log.info("Created alert group: {}", group.getName());
        return group;
    }

    @Override
    @Transactional
    public AlertGroup updateGroup(Long id, String name, String description) {
        AlertGroup group = getGroupById(id);
        group.setName(name);
        group.setDescription(description);
        alertGroupMapper.update(group);
        log.info("Updated alert group: {}", group.getName());
        return group;
    }

    @Override
    @Transactional
    public void deleteGroup(Long id) {
        AlertGroup group = getGroupById(id);
        alertGroupMapper.delete(id);
        log.info("Deleted alert group: {}", group.getName());
    }

    @Override
    public AlertGroup getGroupById(Long id) {
        AlertGroup group = alertGroupMapper.selectById(id);
        if (group == null) {
            throw new BusinessException("告警组不存在");
        }
        return group;
    }

    @Override
    public List<AlertGroup> getAllGroups() {
        return alertGroupMapper.selectAll();
    }

    @Override
    public List<AlertGroup> getActiveGroups() {
        return alertGroupMapper.selectActive();
    }

    @Override
    @Transactional
    public void addEmailToGroup(Long groupId, String email) {
        getGroupById(groupId);
        AlertGroupEmail groupEmail = AlertGroupEmail.builder()
                .groupId(groupId)
                .email(email)
                .build();
        alertGroupMapper.insertEmail(groupEmail);
        log.info("Added email {} to group {}", email, groupId);
    }

    @Override
    @Transactional
    public void removeEmailFromGroup(Long emailId) {
        alertGroupMapper.deleteEmail(emailId);
        log.info("Removed email id {}", emailId);
    }

    @Override
    public List<AlertGroupEmail> getEmailsByGroupId(Long groupId) {
        return alertGroupMapper.selectEmailsByGroupId(groupId);
    }

    @Override
    public List<String> getEmailAddressesByGroupId(Long groupId) {
        return alertGroupMapper.selectEmailAddressesByGroupId(groupId);
    }
}