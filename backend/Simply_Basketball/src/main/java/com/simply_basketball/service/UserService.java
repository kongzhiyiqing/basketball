package com.simply_basketball.service;

import com.simply_basketball.dto.UserLoginDTO;
import com.simply_basketball.dto.UserRegisterDTO;
import com.simply_basketball.dto.UserListDTO;
import com.simply_basketball.dto.LoginResponseDTO;
import com.simply_basketball.entity.User;
import java.util.List;

public interface UserService {
    /**
     * User registration
     */
    User register(UserRegisterDTO registerDTO);

    /**
     * User login
     */
    LoginResponseDTO login(UserLoginDTO loginDTO);

    /**
     * Find user by username
     */
    User findByUsername(String username);

    /**
     * Get user list
     * @param page Page number
     * @param size Page size
     * @return List of users
     */
    List<UserListDTO> getUserList(Integer page, Integer size);

    /**
     * Get user details by ID
     */
    User getUserById(Long userId);

    /**
     * Update user information
     */
    boolean updateUser(Long userId, User user);

    /**
     * Delete user by ID
     */
    boolean deleteUser(Long userId);
}