package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.AlertGroup;
import com.lhb.logvista.entity.AlertGroupEmail;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface AlertGroupMapper {

    @Insert("INSERT INTO alert_groups (name, description, status, created_at, updated_at) VALUES (#{name}, #{description}, #{status}, NOW(), NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(AlertGroup group);

    @Update("UPDATE alert_groups SET name = #{name}, description = #{description}, status = #{status}, updated_at = NOW() WHERE id = #{id}")
    int update(AlertGroup group);

    @Delete("DELETE FROM alert_groups WHERE id = #{id}")
    int delete(Long id);

    @Select("SELECT * FROM alert_groups WHERE id = #{id}")
    AlertGroup selectById(Long id);

    @Select("SELECT * FROM alert_groups ORDER BY created_at DESC")
    List<AlertGroup> selectAll();

    @Select("SELECT * FROM alert_groups WHERE status = 'ACTIVE' ORDER BY created_at DESC")
    List<AlertGroup> selectActive();

    @Insert("INSERT INTO alert_group_emails (group_id, email, created_at) VALUES (#{groupId}, #{email}, NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertEmail(AlertGroupEmail email);

    @Delete("DELETE FROM alert_group_emails WHERE id = #{id}")
    int deleteEmail(Long id);

    @Delete("DELETE FROM alert_group_emails WHERE group_id = #{groupId}")
    int deleteEmailsByGroupId(Long groupId);

    @Select("SELECT * FROM alert_group_emails WHERE group_id = #{groupId}")
    List<AlertGroupEmail> selectEmailsByGroupId(Long groupId);

    @Select("SELECT email FROM alert_group_emails WHERE group_id = #{groupId}")
    List<String> selectEmailAddressesByGroupId(Long groupId);
}