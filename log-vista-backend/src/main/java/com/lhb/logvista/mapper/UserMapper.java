package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface UserMapper {
    User selectById(Long id);

    User selectByEmail(String email);

    User selectByUsername(String username);

    List<User> selectAll();

    void insert(User user);

    void update(User user);

    void deleteById(Long id);

    void updateStatus(@Param("id") Long id, @Param("status") String status);

    void updateLastLogin(@Param("id") Long id, @Param("lastLogin") java.time.LocalDateTime lastLogin);

void updateProfile(User user);
}
