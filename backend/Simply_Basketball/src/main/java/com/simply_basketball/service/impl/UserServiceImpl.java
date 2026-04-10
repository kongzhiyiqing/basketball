package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.simply_basketball.dto.UserLoginDTO;
import com.simply_basketball.dto.UserRegisterDTO;
import com.simply_basketball.dto.UserListDTO;
import com.simply_basketball.dto.LoginResponseDTO;
import com.simply_basketball.entity.*;
import com.simply_basketball.entity.enums.UserRole;
import com.simply_basketball.entity.enums.PlayerPosition;
import com.simply_basketball.mapper.*;
import com.simply_basketball.service.UserService;
import com.simply_basketball.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final CoachMapper coachMapper;
    private final PlayerMapper playerMapper;
    private final YouthPlayerMapper youthPlayerMapper;

    @Override
    @Transactional
    public User register(UserRegisterDTO registerDTO) {
        // Check if username already exists
        if (findByUsername(registerDTO.getUsername()) != null) {
            throw new RuntimeException("Username already exists");
        }

        // Create new user
        User user = new User();
        // Copy basic properties
        user.setUsername(registerDTO.getUsername());
        user.setPassword(SecurityUtils.encryptPassword(registerDTO.getPassword()));
        user.setEmail(registerDTO.getEmail());
        user.setPhone(registerDTO.getPhone());
        user.setAddress(registerDTO.getAddress());
        user.setDateOfBirth(registerDTO.getDateOfBirth());
        // Set role ID
        user.setRoleId(registerDTO.getRole().getId());

        // Save user
        userMapper.insert(user);

        // Handle specific user info based on role type
        switch (registerDTO.getRole()) {
            case COACH:
                registerCoach(user.getId(), registerDTO.getCoach());
                break;
            case PLAYER:
                registerPlayer(user.getId(), registerDTO.getPlayer(), false);
                break;
            case YOUTH_PLAYER:
                registerYouthPlayer(user.getId(), registerDTO.getPlayer(), registerDTO.getYouthPlayer());
                break;
            default:
                break;
        }

        return user;
    }

    private void registerCoach(Long userId, UserRegisterDTO.CoachDTO coachDTO) {
        if (coachDTO == null) {
            throw new RuntimeException("Coach information is required");
        }

        Coach coach = new Coach();
        coach.setUserId(userId);
        coach.setCoachName(coachDTO.getCoachName());
        coach.setCoachImage(coachDTO.getPhotoUrl());
        coach.setHireDate(LocalDate.now());
        coach.setTeamId(coachDTO.getTeamId());
        coachMapper.insert(coach);
    }

    private void registerPlayer(Long userId, UserRegisterDTO.PlayerDTO playerDTO, boolean isYouthPlayer) {
        if (playerDTO == null) {
            throw new RuntimeException("Player information is required");
        }

        Player player = new Player();
        player.setUserId(userId);
        player.setPlayerName(playerDTO.getPlayerName());
        player.setPlayerImage(playerDTO.getPlayerImage());
        player.setPosition(PlayerPosition.valueOf(playerDTO.getPosition()));
        player.setMedicalHistory(playerDTO.getMedicalHistory());
        player.setDoctorName(playerDTO.getDoctorName());
        player.setDoctorPhone(playerDTO.getDoctorPhone());
        player.setDoctorAddress(playerDTO.getDoctorAddress());
        player.setImmediateRelative(playerDTO.getImmediateRelative());
        player.setImmediateRelativePhone(playerDTO.getImmediateRelativePhone());
//        player.setPlayerNumber(playerDTO.getPlayerNumber());
        player.setPlayerRegistrationDate(LocalDate.now());
        player.setIsYouthPlayer(isYouthPlayer);
        player.setTeamId(playerDTO.getTeamId());

        playerMapper.insert(player);
        
        // Return the newly created player ID
        playerDTO.setPlayerId(player.getId());
    }

    private void registerYouthPlayer(Long userId, UserRegisterDTO.PlayerDTO playerDTO, UserRegisterDTO.YouthPlayerDTO youthPlayerDTO) {
        if (playerDTO == null || youthPlayerDTO == null) {
            throw new RuntimeException("Youth player and guardian information is required");
        }

        // First register as a regular player
        registerPlayer(userId, playerDTO, true);

        // Add youth player specific information
        YouthPlayer youthPlayer = new YouthPlayer();
        youthPlayer.setId(playerDTO.getPlayerId());  // Use the ID from Player table
        // Set first guardian information
        youthPlayer.setFirstGuardianRelationship(youthPlayerDTO.getFirstGuardianRelationship());
        youthPlayer.setFirstGuardianAddress(youthPlayerDTO.getFirstGuardianAddress());
        // Set second guardian information
        youthPlayer.setSecondGuardianName(youthPlayerDTO.getSecondGuardianName());
        youthPlayer.setSecondGuardianRelationship(youthPlayerDTO.getSecondGuardianRelationship());
        youthPlayer.setSecondGuardianAddress(youthPlayerDTO.getSecondGuardianAddress());
        youthPlayer.setSecondGuardianPhone(youthPlayerDTO.getSecondGuardianPhone());
        youthPlayer.setGuardianConsentDate(youthPlayerDTO.getGuardianConsentDate());
        youthPlayer.setConsentFormPath(youthPlayerDTO.getConsentFormPath());

        youthPlayerMapper.insert(youthPlayer);
    }

    @Override
    public LoginResponseDTO login(UserLoginDTO loginDTO) {
        // Find user
        User user = findByUsername(loginDTO.getUsername());
        if (user == null) {
            throw new RuntimeException("User not found");
        }

        // Verify password
        if (!SecurityUtils.verifyPassword(loginDTO.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        // Get user role
        String roleName = null;
        for (UserRole userRole : UserRole.values()) {
            if (userRole.getId().equals(user.getRoleId())) {
                roleName = userRole.name();
                break;
            }
        }
        if (roleName == null) {
            throw new RuntimeException("Invalid role ID");
        }

        // Generate token containing user ID and role
        String token = SecurityUtils.generateToken(user.getId(), roleName);
        
        // Return login response DTO
        return new LoginResponseDTO(token, user.getRoleId(), roleName);
    }

    @Override
    public User findByUsername(String username) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, username);
        return userMapper.selectOne(wrapper);
    }

    @Override
    public List<UserListDTO> getUserList(Integer page, Integer size) {
        // Create pagination object
        Page<User> pageParam = new Page<>(page == null ? 1 : page, size == null ? 10 : size);
        
        // Query user list
        Page<User> userPage = userMapper.selectPage(pageParam, null);
        
        // Convert to DTO
        return userPage.getRecords().stream().map(user -> {
            UserListDTO dto = new UserListDTO();
            BeanUtils.copyProperties(user, dto);
            dto.setRoleName(resolveRoleName(user.getRoleId()));
            return dto;
        }).collect(Collectors.toList());
    }

    private String resolveRoleName(Integer roleId) {
        if (roleId == null) {
            return "UNKNOWN_ROLE";
        }
        for (UserRole userRole : UserRole.values()) {
            if (userRole.getId().equals(roleId)) {
                return userRole.name();
            }
        }
        return "UNKNOWN_ROLE";
    }

    @Override
    public User getUserById(Long userId) {
        return userMapper.selectById(userId);
    }

    @Override
    @Transactional
    public boolean updateUser(Long userId, User user) {
        User existing = userMapper.selectById(userId);
        if (existing == null) {
            return false;
        }
        user.setId(userId);
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(SecurityUtils.encryptPassword(user.getPassword()));
        } else {
            user.setPassword(existing.getPassword());
        }
        return userMapper.updateById(user) > 0;
    }

    @Override
    @Transactional
    public boolean deleteUser(Long userId) {
        return userMapper.deleteById(userId) > 0;
    }
}