package com.lhb.logvista.service;

import com.lhb.logvista.entity.AlertGroup;
import com.lhb.logvista.entity.AlertGroupEmail;

import java.util.List;

public interface AlertGroupService {

    AlertGroup createGroup(String name, String description);

    AlertGroup updateGroup(Long id, String name, String description);

    void deleteGroup(Long id);

    AlertGroup getGroupById(Long id);

    List<AlertGroup> getAllGroups();

    List<AlertGroup> getActiveGroups();

    void addEmailToGroup(Long groupId, String email);

    void removeEmailFromGroup(Long emailId);

    List<AlertGroupEmail> getEmailsByGroupId(Long groupId);

    List<String> getEmailAddressesByGroupId(Long groupId);
}