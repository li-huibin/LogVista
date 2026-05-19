package com.lhb.logvista.service;

import com.lhb.logvista.dto.LoginRequest;
import com.lhb.logvista.dto.LoginResponse;
import com.lhb.logvista.dto.UserDTO;
import com.lhb.logvista.entity.User;
import com.lhb.logvista.exception.BusinessException;
import com.lhb.logvista.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String USER_CACHE_PREFIX = "user:";
    private static final long CACHE_EXPIRE_TIME = 30;

    public LoginResponse login(LoginRequest request) {
        User user = userMapper.selectByUsername(request.getUsername());
        if (user == null) {
            throw new BusinessException(401, "用户名或密码错误");
        }
        
        boolean passwordMatch = false;
        String storedPassword = user.getPassword();
        
        if (storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$")) {
            passwordMatch = passwordEncoder.matches(request.getPassword(), storedPassword);
        } else {
            passwordMatch = request.getPassword().equals(storedPassword);
        }
        
        if (!passwordMatch) {
            throw new BusinessException(401, "用户名或密码错误");
        }

        if ("inactive".equals(user.getStatus())) {
            throw new BusinessException(403, "用户已被禁用");
        }

        userMapper.updateLastLogin(user.getId(), LocalDateTime.now());

        String token = JwtTokenProvider.generateToken(user.getId().toString(), user.getEmail(), user.getRole());

        UserDTO userDTO = convertToDTO(user);
        cacheUser(user.getId(), userDTO);

        return LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .expiresIn(86400000L)
                .user(userDTO)
                .build();
    }

    public UserDTO getUserById(Long id) {
        String cacheKey = USER_CACHE_PREFIX + id;
        Object cached = redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return (UserDTO) cached;
        }

        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }

        UserDTO userDTO = convertToDTO(user);
        cacheUser(id, userDTO);
        return userDTO;
    }

    public List<UserDTO> getAllUsers() {
        List<User> users = userMapper.selectAll();
        return users.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public UserDTO createUser(User user) {
        if (userMapper.selectByEmail(user.getEmail()) != null) {
            throw new BusinessException(400, "邮箱已被注册");
        }

        if (userMapper.selectByUsername(user.getUsername()) != null) {
            throw new BusinessException(400, "用户名已存在");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setStatus("active");
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        userMapper.insert(user);
        log.info("用户创建成功: email={}", user.getEmail());

        return convertToDTO(user);
    }

    @Transactional
    public UserDTO updateUser(Long id, User user) {
        User existing = userMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "用户不存在");
        }

        if (!existing.getEmail().equals(user.getEmail()) && userMapper.selectByEmail(user.getEmail()) != null) {
            throw new BusinessException(400, "邮箱已被使用");
        }

        existing.setUsername(user.getUsername());
        existing.setEmail(user.getEmail());
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            existing.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        existing.setRole(user.getRole());
        existing.setUpdatedAt(LocalDateTime.now());

        userMapper.update(existing);
        redisTemplate.delete(USER_CACHE_PREFIX + id);
        log.info("用户更新成功: id={}", id);

        return convertToDTO(existing);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }

        userMapper.deleteById(id);
        redisTemplate.delete(USER_CACHE_PREFIX + id);
        log.info("用户删除成功: id={}", id);
    }

    @Transactional
    public void updateUserStatus(Long id, String status) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }

        userMapper.updateStatus(id, status);
        redisTemplate.delete(USER_CACHE_PREFIX + id);
        log.info("用户状态更新成功: id={}, status={}", id, status);
    }

    public UserDTO getUserProfile(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return convertToDTO(user);
    }

    @Transactional
    public UserDTO updateUserProfile(Long id, User user) {
        User existing = userMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "用户不存在");
        }

        existing.setNickname(user.getNickname());
        existing.setPhone(user.getPhone());
        existing.setEmail(user.getEmail());
        existing.setDepartment(user.getDepartment());
        existing.setPosition(user.getPosition());

        userMapper.updateProfile(existing);
        redisTemplate.delete(USER_CACHE_PREFIX + id);
        log.info("用户个人信息更新成功: id={}", id);

        return convertToDTO(existing);
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .nickname(user.getNickname())
                .phone(user.getPhone())
                .department(user.getDepartment())
                .position(user.getPosition())
                .lastLogin(user.getLastLogin())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    private void cacheUser(Long id, UserDTO userDTO) {
        redisTemplate.opsForValue().set(USER_CACHE_PREFIX + id, userDTO, CACHE_EXPIRE_TIME, java.util.concurrent.TimeUnit.MINUTES);
    }
}
